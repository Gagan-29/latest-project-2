import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./src/models/User.js";
import Doctor from "./src/models/Doctor.js";
import bcrypt from "bcryptjs";
import fs from "fs";

dotenv.config();

async function seed() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/hospital_db");
        console.log("Connected to DB");

        // 1. Create User
        const email = "neuro_test@hospital.com";
        let user = await User.findOne({ email });
        if (!user) {
            const hashed = await bcrypt.hash("password123", 10);
            user = await User.create({
                name: "Dr. Brainiac",
                email,
                password: hashed,
                role: "doctor",
            });
        }

        // 2. Create Doctor Profile
        let doctor = await Doctor.findOne({ userId: user._id });

        // Create schedule for all days
        const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
        const scheduleTemplate = days.map(day => ({
            day,
            slots: [
                { start: new Date("1970-01-01T09:00:00Z"), end: new Date("1970-01-01T09:30:00Z") },
                { start: new Date("1970-01-01T10:00:00Z"), end: new Date("1970-01-01T10:30:00Z") },
                { start: new Date("1970-01-01T11:00:00Z"), end: new Date("1970-01-01T11:30:00Z") },
                { start: new Date("1970-01-01T14:00:00Z"), end: new Date("1970-01-01T14:30:00Z") },
                { start: new Date("1970-01-01T15:00:00Z"), end: new Date("1970-01-01T15:30:00Z") },
            ]
        }));

        if (!doctor) {
            doctor = await Doctor.create({
                userId: user._id,
                name: "Dr. Brainiac",
                department: "Neurology",
                specialties: ["Neurosurgeon", "Brain"],
                scheduleTemplate
            });
        } else {
            doctor.department = "Neurology";
            doctor.scheduleTemplate = scheduleTemplate;
            await doctor.save();
        }

        fs.writeFileSync("seed_log.txt", "SUCCESS: Seeded Dr. Brainiac (Neurology)");
        console.log("Done");
    } catch (err) {
        fs.writeFileSync("seed_log.txt", "ERROR: " + err.message);
    } finally {
        await mongoose.disconnect();
        process.exit(0);
    }
}

seed();
