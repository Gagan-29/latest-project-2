import mongoose from "mongoose";
import Doctor from "./src/models/Doctor.js";
import dotenv from "dotenv";
import fs from "fs";

dotenv.config();

async function nuclearFix() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/hospital_db");
        console.log("Connected to DB");

        // Wipe out existing schedules entirely then recreate
        // This is nuclear but necessary if simple update failed

        const doctors = await Doctor.find({});
        const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

        const defaultSlots = [
            { start: new Date("1970-01-01T09:00:00Z"), end: new Date("1970-01-01T09:30:00Z") },
            { start: new Date("1970-01-01T09:30:00Z"), end: new Date("1970-01-01T10:00:00Z") },
            { start: new Date("1970-01-01T10:00:00Z"), end: new Date("1970-01-01T10:30:00Z") },
            { start: new Date("1970-01-01T10:30:00Z"), end: new Date("1970-01-01T11:00:00Z") },
            { start: new Date("1970-01-01T14:00:00Z"), end: new Date("1970-01-01T14:30:00Z") },
            { start: new Date("1970-01-01T15:00:00Z"), end: new Date("1970-01-01T15:30:00Z") },
        ];

        for (const doc of doctors) {
            console.log(`Resetting ${doc.name}...`);
            doc.scheduleTemplate = []; // Wipe
            await doc.save();

            doc.scheduleTemplate = days.map(day => ({ day, slots: defaultSlots }));
            await doc.save();
            console.log(`  > Rebuilt schedule.`);
        }

        fs.writeFileSync("nuclear_fix_log.txt", "SUCCESS: Reset all doctor schedules.");

    } catch (e) {
        console.error(e);
        fs.writeFileSync("nuclear_fix_log.txt", "ERROR: " + e.message);
    } finally {
        await mongoose.disconnect();
    }
}

nuclearFix();
