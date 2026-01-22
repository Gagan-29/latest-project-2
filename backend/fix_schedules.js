import mongoose from "mongoose";
import Doctor from "./src/models/Doctor.js";
import dotenv from "dotenv";

dotenv.config();

async function fixSchedules() {
  await mongoose.connect(
    process.env.MONGO_URI ||
      process.env.MONGODB_URI ||
      "mongodb://localhost:27017/hospital_db"
  );
  console.log("Connected to DB");

  const doctors = await Doctor.find({});
  console.log(`Found ${doctors.length} doctors.`);

  const days = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];

  // Default Slots: 9-12 AM, 4-6 PM
  const defaultSlots = [
    {
      start: new Date("1970-01-01T09:00:00Z"),
      end: new Date("1970-01-01T09:30:00Z"),
    },
    {
      start: new Date("1970-01-01T09:30:00Z"),
      end: new Date("1970-01-01T10:00:00Z"),
    },
    {
      start: new Date("1970-01-01T10:00:00Z"),
      end: new Date("1970-01-01T10:30:00Z"),
    },
    {
      start: new Date("1970-01-01T10:30:00Z"),
      end: new Date("1970-01-01T11:00:00Z"),
    },
    {
      start: new Date("1970-01-01T16:00:00Z"),
      end: new Date("1970-01-01T16:30:00Z"),
    },
    {
      start: new Date("1970-01-01T16:30:00Z"),
      end: new Date("1970-01-01T17:00:00Z"),
    },
    {
      start: new Date("1970-01-01T17:00:00Z"),
      end: new Date("1970-01-01T17:30:00Z"),
    },
    {
      start: new Date("1970-01-01T17:30:00Z"),
      end: new Date("1970-01-01T18:00:00Z"),
    },
  ];

  for (const doc of doctors) {
    console.log(`Checking ${doc.name} (${doc.department})...`);

    let needsUpdate = false;

    // If no schedule at all, or empty
    if (!doc.scheduleTemplate || doc.scheduleTemplate.length === 0) {
      console.log(`  > No schedule found. Creating default.`);
      doc.scheduleTemplate = days.map((day) => ({ day, slots: defaultSlots }));
      needsUpdate = true;
    } else {
      // Check if it covers all days?
      // Let's just FORCE update for now to guarantee slots for debugging user issue
      // console.log(`  > Schedule exists (${doc.scheduleTemplate.length} days). Force updating to ensure valid slots.`);
      // doc.scheduleTemplate = days.map(day => ({ day, slots: defaultSlots }));
      // needsUpdate = true;

      // Actually, let's only update if a specific day is missing slots
      const hasSlots = doc.scheduleTemplate.some(
        (s) => s.slots && s.slots.length > 0
      );
      if (!hasSlots) {
        console.log(`  > Schedule exists but has NO slots. Updating.`);
        doc.scheduleTemplate = days.map((day) => ({
          day,
          slots: defaultSlots,
        }));
        needsUpdate = true;
      }
    }

    if (needsUpdate) {
      await doc.save();
      console.log(`  > SAVED.`);
    } else {
      console.log(`  > OK.`);
    }
  }

  console.log("Done fixing schedules.");
  await mongoose.disconnect();
}

fixSchedules().catch(console.error);
