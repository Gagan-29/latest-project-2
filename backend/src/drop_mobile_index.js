import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/User.js";

dotenv.config();

const fixIndexes = async () => {
    try {
        if (!process.env.MONGO_URI) {
            console.log("No MONGO_URI, assuming local");
        }

        await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/hospital");
        console.log("Connected to DB");

        const indexes = await User.collection.getIndexes();
        console.log("Current Indexes:", indexes);

        // Drop mobile_1 index if exists (it was unique/sparse)
        if (indexes.mobile_1) {
            await User.collection.dropIndex("mobile_1");
            console.log("Dropped mobile_1 index");
        }

        // We are NOT adding a unique index on 'username' (Name) enforcing uniqueness strictly might be annoying for demo if names collide.
        // However, to support login by name, we should index it for performance, but strictly speaking, for a "Name" based login, 
        // we might have duplicates. The prompt implies "Name" is the ID. 
        // I will attempt to make Name unique in the *Application Logic* (warn user) or just allow duplicates and hope passwords differ?
        // User request: "Login based on names... number need not be unique".
        // I will drop mobile index.

        // Drop email index if it still limits us (though we fixed it to be sparse)
        // We can keep email sparse unique.

        process.exit(0);
    } catch (err) {
        console.error("Script failed:", err);
        process.exit(1);
    }
};

fixIndexes();
