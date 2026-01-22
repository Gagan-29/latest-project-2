import mongoose from "mongoose";

const labReportSchema = new mongoose.Schema(
  {
    labRequestId: { type: mongoose.Schema.Types.ObjectId, ref: "LabRequest", required: true },
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: "Patient", required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor" },
    fileUrl: { type: String, required: true },
    mime: String,
    aiSummaryDoctor: String,
    aiSummaryPatient: String,
    flaggedFindings: [String],
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export default mongoose.model("LabReport", labReportSchema);


