import mongoose from "mongoose";

const admissionSchema = new mongoose.Schema(
  {
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
    roomType: {
      type: String,
      enum: ["general", "twin", "triple", "single"],
      required: true,
    },
    roomNumber: { type: String },
    pricePerDay: { type: Number, required: true },
    status: {
      type: String,
      enum: ["admitted", "discharged"],
      default: "admitted",
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid"],
      default: "pending",
    },
    startDate: { type: Date, default: () => new Date() },
    endDate: { type: Date },
    totalAmount: { type: Number },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // receptionist
    foodIncluded: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("Admission", admissionSchema);
