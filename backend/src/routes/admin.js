import { Router } from "express";
import User from "../models/User.js";
import { authGuard } from "../middleware/auth.js";
import { allowRoles } from "../middleware/rbac.js";
import mongoose from "mongoose";

const router = Router();
router.use(authGuard, allowRoles("admin"));

import Patient from "../models/Patient.js";
import Doctor from "../models/Doctor.js";

router.get("/users", async (_req, res, next) => {
  try {
    const users = await User.find().select("-passwordHash").lean();

    // Enrich with profile data manually since 'ref' is dynamic/missing
    const patientIds = users
      .filter(u => u.role === "patient" && u.profileRef)
      .map(u => u.profileRef);

    const doctorIds = users
      .filter(u => u.role === "doctor" && u.profileRef)
      .map(u => u.profileRef);

    // Fetch profiles
    const patients = patientIds.length ? await Patient.find({ _id: { $in: patientIds } }).lean() : [];
    const doctors = doctorIds.length ? await Doctor.find({ _id: { $in: doctorIds } }).lean() : [];

    // Map back
    const usersWithProfiles = users.map(user => {
      let profile = null;
      if (user.role === "patient" && user.profileRef) {
        profile = patients.find(p => p._id.toString() === user.profileRef.toString());
      } else if (user.role === "doctor" && user.profileRef) {
        profile = doctors.find(d => d._id.toString() === user.profileRef.toString());
      }
      return { ...user, profileData: profile };
    });

    // Filter out orphans (Users with role patient/doctor but NO profile found)
    const validUsers = usersWithProfiles.filter(u => {
      const isDependentRole = ["patient", "doctor"].includes(u.role);
      if (isDependentRole && !u.profileData) return false;
      return true;
    });

    res.json(validUsers);
  } catch (err) {
    next(err);
  }
});

router.delete("/users/:id", async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (user.role === "admin") {
      return res.status(403).json({ message: "Cannot delete admin users" });
    }

    // Cascade delete profile
    if (user.profileRef) {
      if (user.role === "patient") {
        await Patient.findByIdAndDelete(user.profileRef);
      } else if (user.role === "doctor") {
        await Doctor.findByIdAndDelete(user.profileRef);
      }
    }

    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User and profile deleted" });
  } catch (err) {
    next(err);
  }
});

export default router;


