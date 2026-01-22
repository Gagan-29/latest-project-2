import mongoose from "mongoose";
import Doctor from "./src/models/Doctor.js";
import dotenv from "dotenv";

dotenv.config();

const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

async function check() {
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/hospital_db");
    console.log("Connected to DB");

    const doctors = await Doctor.find({});
    console.log(`Found ${doctors.length} doctors.`);

    for (const d of doctors) {
        console.log(`\nDoctor: ${d.name} (${d.department})`);
        console.log("Schedule Template:", JSON.stringify(d.scheduleTemplate, null, 2));

        // Test slot generation for today
        const now = new Date();
        const dayName = days[now.getDay()];
        console.log(`Checking slots for today (${dayName})...`);

        const schedule = d.scheduleTemplate.find(s => s.day === dayName);
        if (schedule) {
            console.log(`  Found schedule for ${dayName} with ${schedule.slots.length} slots.`);
            schedule.slots.forEach(slot => {
                const start = new Date(slot.start);
                console.log(`    Slot raw start: ${slot.start} -> Hours: ${start.getHours()}:${start.getMinutes()}`);
            });
        } else {
            console.log(`  No schedule for ${dayName}.`);
        }
    }

    await mongoose.disconnect();
}

check().catch(console.error);
