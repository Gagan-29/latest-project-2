import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema(
  {
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor", required: true },
    department: String,
    slot: {
      start: { type: Date, required: true },
      end: { type: Date, required: true },
    },
    status: {
      type: String,
      enum: ["requested", "approved", "rescheduled", "cancelled", "completed"],
      default: "requested",
    },
    severity: { type: String, enum: ["critical", "non-critical"], default: "non-critical" },
    notes: String,
  },
  { timestamps: true }
);

appointmentSchema.index({ doctorId: 1, "slot.start": 1 });
appointmentSchema.index({ patientId: 1, status: 1 });
appointmentSchema.index({ doctorId: 1, "slot.start": 1 }, { unique: true });

export default mongoose.model("Appointment", appointmentSchema);


