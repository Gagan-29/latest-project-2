import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./src/models/User.js";
import Doctor from "./src/models/Doctor.js";

dotenv.config();

async function debugDoctors() {
    try {
        await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/hospital_db");
        console.log("Connected to DB");

        const users = await User.find({ role: "doctor" }).lean();
        console.log(`Found ${users.length} Doctor Users`);

        for (const u of users) {
            console.log(`User [${u._id}] Email: ${u.email} ProfileRef: ${u.profileRef}`);
            if (u.profileRef) {
                const doc = await Doctor.findById(u.profileRef).lean();
                if (doc) {
                    console.log(` -> FOUND Profile: ${doc.name} (ID: ${doc._id})`);
                } else {
                    console.log(` -> NOT FOUND Profile ID: ${u.profileRef}`);
                    // Try finding any doctor by userId
                    const docByUserId = await Doctor.findOne({ userId: u._id }).lean();
                    if (docByUserId) {
                        console.dir(docByUserId, { depth: null });
                    }
                }
            } else {
                console.log(` -> No ProfileRef`);
                const docByUserId = await Doctor.findOne({ userId: u._id }).lean();
                if (docByUserId) {
                    console.log(`    (But found doctor doc via userId: ${docByUserId.name} [${docByUserId._id}])`);
                }
            }
            console.log('---');
        }

    } catch (err) {
        console.error(err);
    } finally {
        await mongoose.disconnect();
    }
}

debugDoctors();
