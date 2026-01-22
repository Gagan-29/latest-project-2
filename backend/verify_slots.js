import mongoose from "mongoose";
import Doctor from "./src/models/Doctor.js";
import dotenv from "dotenv";

dotenv.config();

async function verify() {
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/hospital_db");
    console.log("Connected to DB");

    const doctors = await Doctor.find({});
    console.log(`Found ${doctors.length} doctors.`);

    for (const d of doctors) {
        console.log(`\nDoctor: ${d.name} (${d.department})`);
        console.log(`  Schedule Template Length: ${d.scheduleTemplate?.length}`);
        if (d.scheduleTemplate && d.scheduleTemplate.length > 0) {
            console.log(`  Day 0: ${d.scheduleTemplate[0].day}`);
            console.log(`  Day 0 Slots: ${d.scheduleTemplate[0].slots?.length}`);
            // Check type of day
            console.log(`  Day 0 Type: ${typeof d.scheduleTemplate[0].day}`);
        } else {
            console.log("  EMPTY TEMPLATE!");
        }
    }

    await mongoose.disconnect();
}

verify().catch(console.error);
