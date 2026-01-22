import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Patient from "../models/Patient.js";
import Doctor from "../models/Doctor.js";

const router = Router();

const signToken = (userId, role) =>
  jwt.sign({ sub: userId, role }, process.env.JWT_SECRET, { expiresIn: "7d" });

router.post("/register", async (req, res, next) => {
  try {
    const { email, mobile, password, role = "patient", demographics, doctorProfile } = req.body;

    // Check duplicates
    if (email) {
      const existing = await User.findOne({ email });
      if (existing) return res.status(400).json({ message: "Email exists" });
    }

    // For patients, ensure Name is unique for logic, or allow duplicates but then login is tricky.
    // User requested "Login is based on names", implying Name is the credential.
    // We shall treat Name as username for Patient.
    let username = undefined;
    if (role === "patient") {
      // We do not check mobile uniqueness anymore
      if (demographics?.name) {
        username = demographics.name;
        const existingName = await User.findOne({ username, role: "patient" });
        if (existingName) {
          return res.status(400).json({ message: "This Name is already used. Please add a suffix (e.g. Jr) to distinguish." });
        }
      }
    } else {
      // For other roles, mobile might still be checked if we wanted, or just rely on email.
      if (mobile) {
        // Optional: check mobile unique for doctors? User didn't specify.
        // We'll leave it non-unique globally as per schema change.
      }
    }

    const passwordHash = await bcrypt.hash(password, 10);
    // Be careful passing undefined email/mobile - Mongoose sparse index likes undefined, not null/empty string usually
    const user = await User.create({
      email: email || undefined,
      mobile: mobile || undefined, // stored but not unique
      username: username,
      passwordHash,
      role,
      profileRef: null
    });

    if (role === "patient") {
      // Generate unique ID
      const uniqueId = "PID-" + Math.floor(100000 + Math.random() * 900000);
      const patient = await Patient.create({
        userId: user._id,
        demographics: { ...demographics, mobile },
        patientId: uniqueId
      });
      await User.findByIdAndUpdate(user._id, { profileRef: patient._id });
    } else if (role === "doctor") {
      const doctor = await Doctor.create({
        userId: user._id,
        name: doctorProfile?.name,
        department: doctorProfile?.department,
        specialties: doctorProfile?.specialties || [],
      });
      await User.findByIdAndUpdate(user._id, { profileRef: doctor._id });
    }

    const token = signToken(user._id, role);
    const updated = await User.findById(user._id).lean();
    res.status(201).json({ token, role, profileId: updated?.profileRef?.toString() || null });
  } catch (err) {
    next(err);
  }
});

// Login Route with Manual Population
router.post("/login", async (req, res, next) => {
  try {
    const { email, mobile, password, targetUserId } = req.body;

    // 1. Build query to find CANDIDATE users (by identifier)
    const query = [];
    if (email) {
      query.push({ email });
      query.push({ username: email }); // Input matches stored name
      if (/^\d+$/.test(email)) query.push({ mobile: email });
    }
    if (mobile) query.push({ mobile });

    // 2. Find ALL users matching the identifier query
    // Use .lean() to get plain JS objects we can modify
    const candidates = await User.find({ $or: query }).lean();
    if (!candidates.length) return res.status(401).json({ message: "Invalid credentials" });

    // 3. Verify passwords & Populate Profiles
    const validUsers = [];
    for (const user of candidates) {
      if (targetUserId && user._id.toString() !== targetUserId) continue;

      const ok = await bcrypt.compare(password, user.passwordHash);
      if (ok) {
        // Manually fetch the profile based on role
        let profile = null;
        if (user.profileRef) {
          if (user.role === "patient") {
            profile = await Patient.findById(user.profileRef).lean();
          } else if (user.role === "doctor") {
            profile = await Doctor.findById(user.profileRef).lean();
          }
        }
        // Attach profile to user object for downstream logic
        user.profileRef = profile;
        validUsers.push(user);
      }
    }

    if (validUsers.length === 0) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // 4. Handle results
    if (validUsers.length === 1) {
      const user = validUsers[0];
      const token = signToken(user._id, user.role);

      // safely access name
      const name = user.role === "patient"
        ? user.profileRef?.demographics?.name
        : (user.profileRef?.name || "User");

      return res.json({
        token,
        role: user.role,
        profileId: user.profileRef ? user.profileRef._id.toString() : null,
        name: name || "User"
      });
    } else {
      // Multiple users match
      const profiles = validUsers.map(u => ({
        userId: u._id,
        role: u.role,
        name: u.role === "patient" ? u.profileRef?.demographics?.name : (u.profileRef?.name || u.email || "User"),
        age: u.role === "patient" ? u.profileRef?.demographics?.age : null
      }));

      return res.json({ status: "multiple_profiles", profiles });
    }
  } catch (err) {
    next(err);
  }
});

export default router;
