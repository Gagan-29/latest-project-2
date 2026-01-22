import mongoose from "mongoose";
import dotenv from "dotenv";
import Appointment from "./src/models/Appointment.js";
import Doctor from "./src/models/Doctor.js";
import User from "./src/models/User.js";

dotenv.config();

async function debug() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to DB");

  // Check all appointments
  const appointments = await Appointment.find({})
    .populate("doctorId", "name department userId")
    .populate("patientId", "userId demographics");

  console.log(`\n=== FOUND ${appointments.length} APPOINTMENTS ===\n`);

  for (const appt of appointments) {
    console.log(`\nAppointment: ${appt._id}`);
    console.log(`  Status: ${appt.status}`);
    console.log(`  Severity: ${appt.severity}`);
    console.log(`  Slot Start: ${appt.slot.start}`);
    console.log(`  Doctor ID (stored): ${appt.doctorId._id}`);
    console.log(`  Doctor Name: ${appt.doctorId.name}`);
    console.log(`  Doctor userId: ${appt.doctorId.userId}`);
    console.log(`  Patient ID (stored): ${appt.patientId._id}`);
    console.log(`  Patient userId: ${appt.patientId.userId}`);
  }

  console.log("\n=== DOCTORS ===\n");
  const doctors = await Doctor.find({}).populate("userId", "email name");
  for (const doc of doctors) {
    console.log(`${doc.name} (${doc.department})`);
    console.log(`  Doctor _id: ${doc._id}`);
    console.log(`  Doctor userId: ${doc.userId._id}`);
  }

  console.log("\n=== USERS ===\n");
  const users = await User.find({});
  for (const user of users) {
    console.log(`${user.email} (${user.role})`);
    console.log(`  User _id: ${user._id}`);
  }

  await mongoose.disconnect();
}

debug().catch(console.error);
