import { Router } from "express";
import { authGuard } from "../middleware/auth.js";
import { allowRoles } from "../middleware/rbac.js";
import Admission from "../models/Admission.js";
import Patient from "../models/Patient.js";
import Room from "../models/Room.js";

const router = Router();
router.use(authGuard, allowRoles("receptionist"));

// Helper to seed rooms if they don't exist
const seedRooms = async () => {
  const count = await Room.countDocuments();
  if (count > 0) return;

  const rooms = [];
  // General Ward: 101-110 (4 beds)
  for (let i = 101; i <= 110; i++) {
    rooms.push({ number: i.toString(), type: "general", capacity: 4, pricePerDay: 3000 });
  }
  // Twin Sharing: 9000-9010 (2 beds)
  for (let i = 9000; i <= 9010; i++) {
    rooms.push({ number: i.toString(), type: "twin", capacity: 2, pricePerDay: 7000 });
  }
  // Triple Sharing: 8000-8005 (3 beds)
  for (let i = 8000; i <= 8005; i++) {
    rooms.push({ number: i.toString(), type: "triple", capacity: 3, pricePerDay: 5000 });
  }
  // Single Room: 7000-7005 (1 bed)
  for (let i = 7000; i <= 7005; i++) {
    rooms.push({ number: i.toString(), type: "single", capacity: 1, pricePerDay: 9000 });
  }
  await Room.insertMany(rooms);
  console.log("Seeded rooms");
};

// Ensure rooms exist on load (or could be a separate script)
seedRooms().catch(console.error);

// Search patients
router.get("/patients/search", async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q) return res.json([]);

    // Search by patientId or name (case-insensitive)
    const patients = await Patient.find({
      $or: [
        { patientId: { $regex: q, $options: "i" } },
        { "demographics.name": { $regex: q, $options: "i" } },
        { "demographics.mobile": { $regex: q, $options: "i" } } // Also search mobile
      ]
    }).limit(10);
    res.json(patients);
  } catch (err) {
    next(err);
  }
});

router.get("/rooms", async (req, res, next) => {
  try {
    const { type } = req.query;
    const filter = type ? { type } : {};

    const rooms = await Room.find(filter).lean();

    // Find active admissions to calculate occupancy
    const activeAdmissions = await Admission.find({ status: "admitted" }).select("roomNumber").lean();

    // Count occupied beds per room
    const occupancy = {};
    activeAdmissions.forEach(a => {
      if (a.roomNumber) {
        occupancy[a.roomNumber] = (occupancy[a.roomNumber] || 0) + 1;
      }
    });

    const roomsWithAvailability = rooms.map(r => ({
      ...r,
      occupied: occupancy[r.number] || 0,
      vacant: r.capacity - (occupancy[r.number] || 0)
    }));

    res.json(roomsWithAvailability);
  } catch (err) {
    next(err);
  }
});

router.get("/admissions", async (_req, res, next) => {
  try {
    // Populate patient info
    const items = await Admission.find()
      .populate("patientId", "demographics.name patientId") // also fetch custom patientId
      .sort({ createdAt: -1 })
      .lean();
    res.json(items);
  } catch (err) {
    next(err);
  }
});

router.post("/admissions", async (req, res, next) => {
  try {
    const { patientId, roomType, roomNumber } = req.body;

    // patientId is the Database _id of the patient doc, NOT the custom string "PID-..."
    // The frontend should send the _id.

    // Validate Room
    const room = await Room.findOne({ number: roomNumber });
    if (!room) return res.status(400).json({ message: "Invalid room number" });
    if (room.type !== roomType) return res.status(400).json({ message: "Room type mismatch" });

    // Check availability
    const activeAdmissionsCount = await Admission.countDocuments({
      roomNumber,
      status: "admitted"
    });

    if (activeAdmissionsCount >= room.capacity) {
      return res.status(400).json({ message: "Room is full" });
    }

    const admission = await Admission.create({
      patientId, // _id
      roomType,
      roomNumber,
      pricePerDay: room.pricePerDay,
      createdBy: req.user.id,
      foodIncluded: true,
    });

    res.status(201).json(admission);
  } catch (err) {
    next(err);
  }
});

// Dummy payment endpoint
router.post("/admissions/:id/pay", async (req, res, next) => {
  try {
    const admission = await Admission.findByIdAndUpdate(
      req.params.id,
      { paymentStatus: "paid" },
      { new: true }
    );
    if (!admission) return res.status(404).json({ message: "Not found" });
    res.json(admission);
  } catch (err) {
    next(err);
  }
});

router.post("/admissions/:id/discharge", async (req, res, next) => {
  try {
    const admission = await Admission.findById(req.params.id);
    if (!admission) return res.status(404).json({ message: "Not found" });
    if (admission.status === "discharged") return res.json(admission);

    const endDate = new Date();
    const msPerDay = 24 * 60 * 60 * 1000;
    const days = Math.max(
      1,
      Math.ceil((endDate.getTime() - admission.startDate.getTime()) / msPerDay)
    );
    admission.endDate = endDate;
    admission.status = "discharged";
    admission.totalAmount = days * admission.pricePerDay;
    await admission.save();
    res.json(admission);
  } catch (err) {
    next(err);
  }
});

export default router;
