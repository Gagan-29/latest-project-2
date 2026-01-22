import mongoose from "mongoose";
import Doctor from "./src/models/Doctor.js";
import dotenv from "dotenv";
import fs from "fs";

dotenv.config();

async function forceFix() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/hospital_db");
        console.log("Connected to DB");

        const names = ["Dr. Sneha Rao", "Dr. Arun Mehta"];
        const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

        const defaultSlots = [
            { start: new Date("1970-01-01T09:00:00Z"), end: new Date("1970-01-01T09:30:00Z") },
            { start: new Date("1970-01-01T10:00:00Z"), end: new Date("1970-01-01T10:30:00Z") },
            { start: new Date("1970-01-01T11:00:00Z"), end: new Date("1970-01-01T11:30:00Z") },
            { start: new Date("1970-01-01T14:00:00Z"), end: new Date("1970-01-01T14:30:00Z") },
            { start: new Date("1970-01-01T15:00:00Z"), end: new Date("1970-01-01T15:30:00Z") },
        ];

        const template = days.map(day => ({ day, slots: defaultSlots }));

        for (const name of names) {
            const doc = await Doctor.findOne({ name });
            if (doc) {
                console.log(`Found ${name}. Updating schedule...`);
                doc.scheduleTemplate = template;
                // Ensure department is capitalized correctly too
                if (name.includes("Sneha")) doc.department = "Neurology";
                if (name.includes("Arun")) doc.department = "Cardiology";

                await doc.save();
                console.log(`Updated ${name}.`);
            } else {
                console.log(`Could not find ${name}.`);
            }
        }

        fs.writeFileSync("force_fix_log.txt", "SUCCESS: Updated Sneha and Arun.");

    } catch (e) {
        console.error(e);
        fs.writeFileSync("force_fix_log.txt", "ERROR: " + e.message);
    } finally {
        await mongoose.disconnect();
    }
}

forceFix();
