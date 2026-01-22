import { Router } from "express";
import { authGuard } from "../middleware/auth.js";
import { allowRoles } from "../middleware/rbac.js";
import Prescription from "../models/Prescription.js";
import LabReport from "../models/LabReport.js";

const router = Router();
router.use(authGuard);

// Note: Prescription model refs Doctor as 'doctorId'
router.get("/prescriptions", allowRoles("patient"), async (req, res, next) => {
  try {
    const items = await Prescription.find({ patientId: req.user.profileId })
      .populate("doctorId", "name department")
      .populate("consultationId") // Added to get diagnosis/summary
      .sort({ createdAt: -1 })
      .lean();
    res.json(items);
  } catch (err) {
    next(err);
  }
});

router.get("/reports", allowRoles("patient"), async (req, res, next) => {
  try {
    const reports = await LabReport.find({ patientId: req.user.profileId })
      .populate("doctorId", "name")
      .populate("labRequestId", "tests")
      .sort({ createdAt: -1 })
      .lean();
    res.json(reports);
  } catch (err) {
    next(err);
  }
});

export default router;


