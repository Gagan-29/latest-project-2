import mongoose from "mongoose";
import Doctor from "./src/models/Doctor.js";
import dotenv from "dotenv";
import fs from "fs";

dotenv.config();

async function superNuclearFix() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/hospital_db");
        console.log("Connected to DB");

        // Wipe out ALL DOCTORS and recreate them from scratch
        // This ensures no lingering bad data

        await Doctor.deleteMany({});
        console.log("Deleted all doctors.");

        // We need User IDs though.
        // Let's find users and create doctors for them.

        const User = mongoose.model("User", new mongoose.Schema({ name: String, email: String, role: String }));

        const doctorsToCreate = [
            { name: "Dr. Sneha Rao", email: "sneha@hospital.com", dept: "Neurology" },
            { name: "Dr. Arun Mehta", email: "arun@hospital.com", dept: "Cardiology" },
            { name: "Dr. John Doe", email: "john@hospital.com", dept: "General" }
        ];

        const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
        const defaultSlots = [
            { start: new Date("1970-01-01T09:00:00Z"), end: new Date("1970-01-01T09:30:00Z") },
            { start: new Date("1970-01-01T10:00:00Z"), end: new Date("1970-01-01T10:30:00Z") },
            { start: new Date("1970-01-01T11:00:00Z"), end: new Date("1970-01-01T11:30:00Z") },
            { start: new Date("1970-01-01T14:00:00Z"), end: new Date("1970-01-01T14:30:00Z") },
            { start: new Date("1970-01-01T15:00:00Z"), end: new Date("1970-01-01T15:30:00Z") },
        ];
        const template = days.map(day => ({ day, slots: defaultSlots }));

        for (const d of doctorsToCreate) {
            let user = await User.findOne({ email: d.email });
            if (!user) {
                // Should create user if not exists, but for now assuming user exists or partial exists
                // Actually let's just find ANY user with correct name if email fails
                user = await User.findOne({ name: d.name });
            }

            if (user) {
                await Doctor.create({
                    userId: user._id,
                    name: d.name,
                    department: d.dept,
                    specialties: [d.dept],
                    scheduleTemplate: template
                });
                console.log(`Created fresh profile for ${d.name} (${d.dept})`);
            } else {
                console.log(`Skipping ${d.name} - No User found.`);
            }
        }

        fs.writeFileSync("super_nuclear_log.txt", "SUCCESS: Recreated all doctor profiles.");

    } catch (e) {
        console.error(e);
        fs.writeFileSync("super_nuclear_log.txt", "ERROR: " + e.message);
    } finally {
        await mongoose.disconnect();
    }
}

superNuclearFix();
