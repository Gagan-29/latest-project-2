import { Router } from "express";
import Consultation from "../models/Consultation.js";
import Prescription from "../models/Prescription.js";
import { authGuard } from "../middleware/auth.js";
import { allowRoles } from "../middleware/rbac.js";
import { checkPrescription } from "../services/ai.js";

const router = Router();
router.use(authGuard);

router.post("/", allowRoles("doctor"), async (req, res, next) => {
  try {
    const { appointmentId, summary, diagnosis, observations, notes, prescription } = req.body;
    const consult = await Consultation.create({
      appointmentId,
      doctorId: req.user.profileId,
      summary,
      diagnosis,
      observations,
      notes,
    });

    let prescriptionDoc = null;
    if (prescription) {
      const check = await checkPrescription(prescription);
      prescriptionDoc = await Prescription.create({
        consultationId: consult._id,
        doctorId: req.user.profileId,
        patientId: prescription.patientId,
        items: prescription.items || [],
        interactionsChecked: !check.interactions.length,
        allergiesChecked: !check.allergies.length,
      });
    }

    res.status(201).json({ consult, prescription: prescriptionDoc });
  } catch (err) {
    next(err);
  }
});

router.get("/history", allowRoles("doctor", "patient"), async (req, res, next) => {
  try {
    const { patientId } = req.query;
    let filter = {};

    if (req.user.role === "doctor") {
      if (patientId) {
        filter = { patientId };
      } else {
        filter = { doctorId: req.user.profileId };
      }
    } else {
      filter = { patientId: req.user.profileId };
    }

    const history = await Prescription.find(filter)
      .populate("consultationId")
      .populate("doctorId", "name department")
      .populate("patientId", "demographics.name")
      .sort({ createdAt: -1 })
      .lean();

    res.json(history);
  } catch (err) {
    next(err);
  }
});

router.get("/", allowRoles("doctor", "patient"), async (req, res, next) => {
  try {
    const filter =
      req.user.role === "doctor"
        ? { doctorId: req.user.profileId }
        : { patientId: req.user.profileId };
    const items = await Prescription.find(filter).lean();
    res.json(items);
  } catch (err) {
    next(err);
  }
});

export default router;


