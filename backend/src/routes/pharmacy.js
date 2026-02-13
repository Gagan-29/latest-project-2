import { Router } from "express";
import Inventory from "../models/Inventory.js";
import Prescription from "../models/Prescription.js";
import Patient from "../models/Patient.js";
import { authGuard } from "../middleware/auth.js";
import { allowRoles } from "../middleware/rbac.js";

const router = Router();

// Protect all pharmacy routes
router.use(authGuard, allowRoles("pharmacy", "admin"));

// --- Inventory Management ---

router.get("/inventory", async (req, res, next) => {
    try {
        const { q } = req.query;
        const filter = q ? { name: { $regex: q, $options: "i" } } : {};
        const items = await Inventory.find(filter).sort({ name: 1 });
        res.json(items);
    } catch (err) {
        next(err);
    }
});

router.post("/inventory", async (req, res, next) => {
    try {
        const { name, stock, price, position, category } = req.body;
        // Update if exists, else create
        const item = await Inventory.findOneAndUpdate(
            { name },
            { name, stock, price, position, category },
            { new: true, upsert: true }
        );
        res.json(item);
    } catch (err) {
        next(err);
    }
});

router.delete("/inventory/:id", async (req, res, next) => {
    try {
        await Inventory.findByIdAndDelete(req.params.id);
        res.json({ message: "Deleted" });
    } catch (err) {
        next(err);
    }
});

// --- Prescription Fulfillment ---

// Search Patients by Name or ID
router.get("/patients/search", async (req, res, next) => {
    try {
        const { q } = req.query;
        if (!q) return res.json([]);

        // Search by name (case insensitive) or patientId
        const patients = await Patient.find({
            $or: [
                { "demographics.name": { $regex: q, $options: "i" } },
                { patientId: { $regex: q, $options: "i" } }
            ]
        })
            .select("patientId demographics.name demographics.age demographics.gender")
            .limit(10);

        res.json(patients.map(p => ({
            _id: p._id,
            patientId: p.patientId,
            name: p.demographics?.name,
            age: p.demographics?.age,
            gender: p.demographics?.gender
        })));
    } catch (err) {
        next(err);
    }
});

// Search Prescriptions by Patient ID (e.g., PID-123456)
router.get("/prescriptions", async (req, res, next) => {
    try {
        const { patientId } = req.query; // This is the string "PID-..."

        if (!patientId) return res.json([]);

        const patient = await Patient.findOne({ patientId });
        if (!patient) return res.status(404).json({ message: "Patient not found" });

        const prescriptions = await Prescription.find({ patientId: patient._id })
            .populate("doctorId", "name department")
            .populate("patientId", "demographics patientId")
            .sort({ createdAt: -1 });

        res.json(prescriptions);
    } catch (err) {
        next(err);
    }
});

// Calculate Bill (Preview)
router.post("/prescriptions/:id/calculate", async (req, res, next) => {
    try {
        const prescription = await Prescription.findById(req.params.id);
        if (!prescription) return res.status(404).json({ message: "Not found" });

        let total = 0;
        const details = [];

        for (const item of prescription.items) {
            const invItem = await Inventory.findOne({ name: { $regex: new RegExp(`^${item.name}$`, "i") } });
            const available = invItem ? invItem.stock > 0 : false;
            const price = invItem ? invItem.price : 0;
            // Estimate quantity: logic needed?
            // For now assume 1 unit per day * duration? Or just quantity 1 unit for simplicity?
            // Usually prescription has dosage/duration. 
            // Let's assume quantity = durationDays (e.g. 5 days = 5 pills/strips). 
            // This is a rough approximation for the demo.
            const qty = item.durationDays || 1;
            const lineTotal = price * qty;

            total += lineTotal;
            details.push({
                name: item.name,
                qty,
                price,
                lineTotal,
                available,
                position: invItem?.position || "Not in stock"
            });
        }

        res.json({ total, details });
    } catch (err) {
        next(err);
    }
});

// Pay Bill
router.post("/prescriptions/:id/pay", async (req, res, next) => {
    try {
        const { amount } = req.body;
        const prescription = await Prescription.findByIdAndUpdate(
            req.params.id,
            { paymentStatus: "paid", totalAmount: amount },
            { new: true }
        );
        res.json(prescription);
    } catch (err) {
        next(err);
    }
});

// Dispense Medicines (Deduct Stock)
router.post("/prescriptions/:id/dispense", async (req, res, next) => {
    try {
        const { items } = req.body; // Expect items: [{ name, qty }]

        if (!items || !Array.isArray(items)) {
            return res.status(400).json({ message: "No items provided for dispensing" });
        }

        const prescription = await Prescription.findById(req.params.id);
        if (!prescription) return res.status(404).json({ message: "Not found" });

        if (prescription.paymentStatus !== "paid") {
            return res.status(400).json({ message: "Bill must be paid first" });
        }

        // 1. Verify Stock Availability for ALL items first
        const deductions = [];
        for (const item of items) {
            const invItem = await Inventory.findOne({ name: { $regex: new RegExp(`^${item.name}$`, "i") } });
            if (!invItem) {
                return res.status(400).json({ message: `Item not found in inventory: ${item.name}` });
            }
            if (invItem.stock < item.qty) {
                return res.status(400).json({ message: `Insufficient stock for ${item.name}. Required: ${item.qty}, Available: ${invItem.stock}` });
            }
            deductions.push({ invItem, qty: item.qty });
        }

        // 2. Deduct Stock safely
        for (const { invItem, qty } of deductions) {
            invItem.stock -= qty;
            await invItem.save();
        }

        prescription.status = "dispensed";
        await prescription.save();

        res.json({ message: "Medicines dispensed and stock updated successfully." });
    } catch (err) {
        next(err);
    }
});

export default router;
