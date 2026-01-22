import mongoose from "mongoose";

const consultationSchema = new mongoose.Schema(
  {
    appointmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Appointment", required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor", required: true },
    summary: String,
    diagnosis: String,
    observations: String,
    notes: String,
  },
  { timestamps: true }
);

export default mongoose.model("Consultation", consultationSchema);


