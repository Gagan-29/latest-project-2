import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    email: { type: String, unique: true, sparse: true, lowercase: true },
    mobile: { type: String }, // Not unique anymore
    username: { type: String }, // Stores name for patient login
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["patient", "doctor", "lab", "admin", "receptionist", "pharmacy"],
      required: true,
    },
    profileRef: { type: mongoose.Schema.Types.ObjectId },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);


