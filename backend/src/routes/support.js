import { Router } from "express";
import Doctor from "../models/Doctor.js";

const router = Router();

router.post("/chat", async (req, res, next) => {
    try {
        const { message } = req.body;
        const lower = message.toLowerCase();

        let response = "I can help you with hospital hours and finding doctor availability. Please ask specifically about these or mention a doctor's name.";

        // 1. Working Hours
        if (lower.includes("hour") || lower.includes("time") || lower.includes("open") || lower.includes("close") || lower.includes("working")) {
            response = "Our hospital is open 24/7 for emergencies. The Outpatient Department (OPD) operates from 9:00 AM to 5:00 PM, Monday to Saturday.";
        }

        // 2. Doctor Slots
        else if (lower.includes("slot") || lower.includes("appointment") || lower.includes("book") || lower.includes("doctor")) {
            // detailed search
            const doctors = await Doctor.find({});
            const foundDoc = doctors.find(d => lower.includes(d.name.toLowerCase()));

            if (foundDoc) {
                response = `Dr. ${foundDoc.name} (${foundDoc.department}) is currently active. Please log in to view their specific available slots and book an appointment.`;
            } else if (lower.includes("slot") || lower.includes("available")) {
                // List some departments or ask for name
                const depts = [...new Set(doctors.map(d => d.department))].filter(Boolean).join(", ");
                response = `We have doctors available in the following departments: ${depts}. Please mention a doctor's name to check their status, or specific availability is viewable after login.`;
            }
        } else if (lower.includes("hello") || lower.includes("hi")) {
            response = "Hello! I am the hospital AI assistant. How can I help you today?";
        }

        res.json({ response });
    } catch (err) {
        next(err);
    }
});

export default router;
