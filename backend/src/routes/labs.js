import { Router } from "express";
import multer from "multer";
import path from "path";
import LabRequest from "../models/LabRequest.js";
import LabReport from "../models/LabReport.js";
import { authGuard } from "../middleware/auth.js";
import { allowRoles } from "../middleware/rbac.js";
import { summarizeReport } from "../services/ai.js";

const router = Router();
router.use(authGuard);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads"),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    cb(null, `${unique}${path.extname(file.originalname || "")}`);
  },
});
const upload = multer({ storage });

router.post("/requests", allowRoles("doctor"), async (req, res, next) => {
  try {
    const { appointmentId, patientId, tests, notes } = req.body;
    const request = await LabRequest.create({
      appointmentId,
      patientId,
      doctorId: req.user.profileId,
      tests,
      notes,
    });
    res.status(201).json(request);
  } catch (err) {
    next(err);
  }
});

router.get("/requests", allowRoles("lab", "doctor"), async (req, res, next) => {
  try {
    const filter = req.user.role === "doctor" ? { doctorId: req.user.profileId } : {};
    const items = await LabRequest.find(filter)
      .populate("patientId", "demographics.name")
      .populate("doctorId", "name department")
      .sort({ createdAt: -1 })
      .lean();

    const requestIds = items.map(i => i._id);
    const reports = await LabReport.find({ labRequestId: { $in: requestIds } }).lean();

    const itemsWithReports = items.map(item => {
      const report = reports.find(r => r.labRequestId.toString() === item._id.toString());
      return { ...item, report };
    });

    res.json(itemsWithReports);
  } catch (err) {
    next(err);
  }
});

router.patch("/requests/:id/status", allowRoles("lab"), async (req, res, next) => {
  try {
    const { status } = req.body;
    const updated = await LabRequest.findByIdAndUpdate(req.params.id, { status }, { new: true });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.post(
  "/reports",
  allowRoles("lab"),
  upload.single("file"),
  async (req, res, next) => {
    try {
      const { labRequestId, patientId, doctorId, fileUrl, mime } = req.body;
      const summaries = await summarizeReport();
      const storedUrl = req.file ? `/uploads/${req.file.filename}` : fileUrl;
      const storedMime = req.file ? req.file.mimetype : mime;
      if (!storedUrl) return res.status(400).json({ message: "Missing file" });
      const report = await LabReport.create({
        labRequestId,
        patientId,
        doctorId,
        fileUrl: storedUrl,
        mime: storedMime,
        aiSummaryDoctor: summaries.doctorSummary,
        aiSummaryPatient: summaries.patientSummary,
        flaggedFindings: summaries.flags,
        uploadedBy: req.user.id,
      });
      await LabRequest.findByIdAndUpdate(labRequestId, { status: "uploaded" });
      res.status(201).json(report);
    } catch (err) {
      next(err);
    }
  }
);

router.get("/reports", allowRoles("doctor", "patient"), async (req, res, next) => {
  try {
    let filter = {};
    if (req.user.role === "doctor") {
      // Allow doctor to see all reports for a patient, or their own
      if (req.query.patientId) {
        filter = { patientId: req.query.patientId };
      } else {
        filter = { doctorId: req.user.profileId };
      }
    } else if (req.user.role === "patient") {
      filter = { patientId: req.user.profileId };
    }

    // Fallback if profileId is missing (e.g. pure User role without profile population logic in middleware)
    // But typically we populate it. If not, this might fail or return empty.

    const reports = await LabReport.find(filter)
      .populate("patientId", "demographics.name")
      .populate("doctorId", "name department")
      .populate("labRequestId", "tests")
      .sort({ createdAt: -1 })
      .lean();
    res.json(reports);
  } catch (err) {
    next(err);
  }
});

export default router;


