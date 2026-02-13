import mongoose from "mongoose";

const testSchema = new mongoose.Schema(
  {
    type: String,
    name: String,
    priority: { type: String, enum: ["low", "normal", "high"], default: "normal" },
  },
  { _id: false }
);

const labRequestSchema = new mongoose.Schema(
  {
    appointmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Appointment" },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor", required: true },
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
    tests: [testSchema],
    status: { type: String, enum: ["requested", "in_progress", "uploaded", "completed"], default: "requested" },
    notes: String,
  },
  { timestamps: true }
);

export default mongoose.model("LabRequest", labRequestSchema);


