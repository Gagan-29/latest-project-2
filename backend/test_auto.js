import mongoose from "mongoose";
import Doctor from "./src/models/Doctor.js";
import Appointment from "./src/models/Appointment.js";
import dotenv from "dotenv";

dotenv.config();

const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

async function testAutoBook() {
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/hospital_db");
    console.log("Connected to DB");

    const department = "Neurology"; // Testing this
    console.log(`Searching for doctors in: ${department} (case-insensitive regex)`);

    const doctors = await Doctor.find({
        department: { $regex: new RegExp(`^${department}$`, "i") }
    });

    if (!doctors.length) {
        console.log("No doctors found!");
        await mongoose.disconnect();
        return;
    }
    console.log(`Found ${doctors.length} doctors.`);

    const now = new Date();
    console.log("Current Time:", now.toString());

    for (let d = 0; d < 7; d++) {
        const currentDate = new Date();
        currentDate.setDate(now.getDate() + d);
        const dayName = days[currentDate.getDay()];

        console.log(`\nChecking Day +${d}: ${currentDate.toDateString()} (${dayName})`);

        for (const doctor of doctors) {
            console.log(`  Doctor: ${doctor.name}`);
            const schedule = doctor.scheduleTemplate.find(s => s.day === dayName);

            if (!schedule) {
                console.log("    No schedule for this day.");
                continue;
            }

            console.log(`    Found ${schedule.slots.length} slots.`);

            for (const slotTemplate of schedule.slots) {
                const slotStart = new Date(currentDate);
                const tStart = new Date(slotTemplate.start);
                slotStart.setHours(tStart.getHours(), tStart.getMinutes(), 0, 0);

                const slotEnd = new Date(currentDate);
                const tEnd = new Date(slotTemplate.end);
                slotEnd.setHours(tEnd.getHours(), tEnd.getMinutes(), 0, 0);

                // Log comparison
                const isFuture = slotStart > now;
                console.log(`      Slot: ${slotStart.toLocaleTimeString()} - Future? ${isFuture}`);

                if (!isFuture) continue;

                const taken = await Appointment.findOne({
                    doctorId: doctor._id,
                    "slot.start": slotStart,
                    status: { $in: ["requested", "approved", "rescheduled", "completed"] }
                });

                if (!taken) {
                    console.log("      ✨ AVAILABLE! Would book here.");
                    await mongoose.disconnect();
                    return;
                } else {
                    console.log("      Taken.");
                }
            }
        }
    }

    console.log("No slots found after 7 days.");
    await mongoose.disconnect();
}

testAutoBook().catch(console.error);
