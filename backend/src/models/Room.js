import mongoose from "mongoose";

const roomSchema = new mongoose.Schema(
    {
        number: { type: String, required: true, unique: true },
        type: {
            type: String,
            enum: ["general", "twin", "triple", "single"],
            required: true,
        },
        capacity: { type: Number, required: true, default: 1 },
        pricePerDay: { type: Number, required: true },
    },
    { timestamps: true }
);

export default mongoose.model("Room", roomSchema);
