import mongoose from "mongoose";

const doctorSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    department: String,
    specialties: [String],
    scheduleTemplate: [
      {
        day: String,
        slots: [{ start: Date, end: Date }],
      },
    ],
    workloadScore: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("Doctor", doctorSchema);


