import { Router } from "express";
import Doctor from "../models/Doctor.js";

const router = Router();

// public list of doctors (for selection)
router.get("/", async (req, res, next) => {
  try {
    const { department } = req.query;
    const filter = department ? { department } : {};
    const doctors = await Doctor.find(filter)
      .select("_id name department specialties")
      .sort({ department: 1, name: 1 })
      .lean();
    res.json(doctors);
  } catch (err) {
    next(err);
  }
});

export default router;


