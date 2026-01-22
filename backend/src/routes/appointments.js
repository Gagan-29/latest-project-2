import { Router } from "express";
import fs from "fs";
import path from "path";
import Appointment from "../models/Appointment.js";
import Doctor from "../models/Doctor.js";
import { authGuard } from "../middleware/auth.js";
import { allowRoles } from "../middleware/rbac.js";
import { triageSymptoms } from "../services/ai.js";

const router = Router();

router.use(authGuard);

// Helper to get day name
const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// auto-book earliest slot for critical symptoms
router.post("/auto-book", allowRoles("patient"), async (req, res, next) => {
  try {
    const { department, symptoms } = req.body;
    if (!req.user.profileId) {
      return res.status(400).json({ message: "Patient profile not found" });
    }

    // 1. Find doctors in department
    // 1. Find doctors in department (case-insensitive)
    const doctors = await Doctor.find({
      department: { $regex: new RegExp(`^${department}$`, "i") }
    });

    fs.appendFileSync("debug.log", `\n[${new Date().toISOString()}] Auto-book req for: ${department}\n`);
    fs.appendFileSync("debug.log", `Found ${doctors.length} doctors.\n`);

    if (!doctors.length) {
      fs.appendFileSync("debug.log", `No doctors found.\n`);
      return res.status(404).json({ message: "No doctors found in this department" });
    }

    // 2. Search for next available slot (Limit to 7 days)
    let bookedAppointment = null;
    const now = new Date();

    // We iterate day by day
    for (let d = 0; d < 7; d++) {
      const currentDate = new Date();
      currentDate.setDate(now.getDate() + d);
      const dayName = days[currentDate.getDay()];

      fs.appendFileSync("debug.log", `Checking Day ${d}: ${dayName} (${currentDate.toDateString()})\n`);

      // Shuffle doctors to distribute load? Or just sort? For now, simple iteration.
      for (const doctor of doctors) {
        fs.appendFileSync("debug.log", `  Doctor: ${doctor.name} (Dept: ${doctor.department})\n`);
        const schedule = doctor.scheduleTemplate.find(s => s.day === dayName);
        if (!schedule || !schedule.slots) {
          fs.appendFileSync("debug.log", `    No schedule/slots.\n`);
          continue;
        }

        fs.appendFileSync("debug.log", `    Found ${schedule.slots.length} slots.\n`);

        for (const slotTemplate of schedule.slots) {
          // Construct actual slot time
          // Assuming slotTemplate.start is a Date object, we take its hours/minutes
          const slotStart = new Date(currentDate);
          const tStart = new Date(slotTemplate.start);
          slotStart.setHours(tStart.getHours(), tStart.getMinutes(), 0, 0);

          const slotEnd = new Date(currentDate);
          const tEnd = new Date(slotTemplate.end);
          slotEnd.setHours(tEnd.getHours(), tEnd.getMinutes(), 0, 0);

          // Must be in future
          const isFuture = slotStart > now;
          fs.appendFileSync("debug.log", `      Slot: ${slotStart.toLocaleTimeString()} - Future: ${isFuture}\n`);

          if (!isFuture) continue;

          // Check if slot is taken
          const taken = await Appointment.findOne({
            doctorId: doctor._id,
            "slot.start": slotStart,
            status: { $in: ["requested", "approved", "rescheduled", "completed"] }
          });

          if (!taken) {
            fs.appendFileSync("debug.log", `      AVAILABLE! Booking.\n`);
            // Found one! Book it.
            bookedAppointment = await Appointment.create({
              patientId: req.user.profileId,
              doctorId: doctor._id,
              department: doctor.department, // ensure consistency
              slot: { start: slotStart, end: slotEnd },
              severity: "critical",
              status: "approved", // auto-approve critical
              notes: `[AUTO-BOOKED CRITICAL] ${symptoms}`,
            });
            break;
          }
        }
        if (bookedAppointment) break;
      }
      if (bookedAppointment) break;
    }

    if (!bookedAppointment) {
      return res.status(404).json({ message: "No available slots found for the next 7 days." });
    }

    // Return populated data
    const populated = await Appointment.findById(bookedAppointment._id)
      .populate("doctorId", "name department")
      .populate("patientId", "demographics.name");

    res.status(201).json(populated);

  } catch (err) {
    next(err);
  }
});

// patient creates appointment
router.post("/", allowRoles("patient"), async (req, res, next) => {
  try {
    const { doctorId, department, slot, symptoms } = req.body;
    const severityResult = await triageSymptoms(symptoms || "");
    if (!req.user.profileId) {
      return res.status(400).json({ message: "Patient profile not found for user" });
    }
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(400).json({ message: "Doctor not found" });

    // Concurrency guard: block same start time for the doctor (except cancelled)
    const existing = await Appointment.findOne({
      doctorId,
      "slot.start": new Date(slot.start),
      status: { $in: ["requested", "approved", "rescheduled", "completed"] },
    });
    if (existing) {
      return res.status(409).json({ message: "Slot not free" });
    }

    const appointment = await Appointment.create({
      patientId: req.user.profileId,
      doctorId,
      department: department || doctor.department,
      slot,
      severity: severityResult.severity,
      notes: symptoms,
    });
    res.status(201).json(appointment);
  } catch (err) {
    // duplicate key from unique index
    if (err?.code === 11000) {
      return res.status(409).json({ message: "Slot not free" });
    }
    next(err);
  }
});

// doctor or patient view their appointments
router.get("/", allowRoles("patient", "doctor"), async (req, res, next) => {
  try {
    const filter =
      req.user.role === "patient"
        ? { patientId: req.user.profileId }
        : { doctorId: req.user.profileId };
    const items = await Appointment.find(filter)
      .populate("doctorId", "name department")
      .populate("patientId", "demographics.name")
      .sort({ "slot.start": 1 })
      .lean();
    res.json(items);
  } catch (err) {
    next(err);
  }
});

// doctor updates status
router.patch("/:id/status", allowRoles("doctor"), async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowed = ["approved", "rescheduled", "cancelled", "completed"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }
    const updated = await Appointment.findOneAndUpdate(
      { _id: req.params.id, doctorId: req.user.profileId },
      { status },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "Not found" });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

export default router;


