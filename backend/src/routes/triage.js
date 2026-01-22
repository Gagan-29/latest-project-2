import { Router } from "express";
import { triageSymptoms } from "../services/ai.js";

const router = Router();

router.post("/", async (req, res, next) => {
  try {
    const { symptoms } = req.body;
    const result = await triageSymptoms(symptoms || "");
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;


