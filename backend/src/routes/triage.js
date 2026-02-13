import { Router } from "express";
import { triageSymptoms, getMedicalAdvice } from "../services/ai.js";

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

router.post("/chat", async (req, res, next) => {
  try {
    const { messages } = req.body;
    // messages should be an array of { role: "user"|"assistant", content: string }
    const result = await getMedicalAdvice(messages || []);
    res.json({ response: result });
  } catch (err) {
    next(err);
  }
});

export default router;


