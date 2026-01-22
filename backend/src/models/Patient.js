import mongoose from "mongoose";

const patientSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    patientId: { type: String, unique: true },
    demographics: {
      name: String,
      age: Number,
      gender: String,
      mobile: String,
    },
    allergies: [String],
    conditions: [String],
    insurance: { provider: String, memberId: String },
  },
  { timestamps: true }
);

export default mongoose.model("Patient", patientSchema);


