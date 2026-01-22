import mongoose from "mongoose";

const inventorySchema = new mongoose.Schema(
    {
        name: { type: String, required: true, unique: true },
        stock: { type: Number, default: 0 },
        price: { type: Number, default: 0 },
        position: { type: String, default: "" }, // e.g., "Rack A1"
        category: String,
        batchNumber: String,
        expiryDate: Date
    },
    { timestamps: true }
);

export default mongoose.model("Inventory", inventorySchema);
