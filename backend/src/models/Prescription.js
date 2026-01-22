import mongoose from "mongoose";

const timingSchema = new mongoose.Schema(
  {
    beforeFood: { type: Boolean, default: false },
    enabled: { type: Boolean, default: false },
  },
  { _id: false }
);

const itemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    dosage: String,
    timing: {
      morning: timingSchema,
      afternoon: timingSchema,
      night: timingSchema,
    },
    durationDays: Number,
  },
  { _id: false }
);

const prescriptionSchema = new mongoose.Schema(
  {
    consultationId: { type: mongoose.Schema.Types.ObjectId, ref: "Consultation", required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor", required: true },
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
    items: [itemSchema],
    interactionsChecked: { type: Boolean, default: false },
    allergiesChecked: { type: Boolean, default: false },
    status: { type: String, enum: ["pending", "dispensed"], default: "pending" },
    paymentStatus: { type: String, enum: ["pending", "paid"], default: "pending" },
    totalAmount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("Prescription", prescriptionSchema);


