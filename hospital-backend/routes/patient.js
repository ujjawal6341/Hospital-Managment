import express from "express";
import Appointment from "../models/Appointment.js";
import User from "../models/User.js";
import { auth } from "../middleware/auth.js";

const router = express.Router();

/* ===================== PATIENT PROFILE ===================== */
router.get("/profile", auth, async (req, res) => {
  try {
    if (req.user.role !== "patient") {
      return res.status(403).json({ message: "Access denied" });
    }

    const patient = await User.findById(req.user.id).select("-password");
    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    res.status(200).json(patient);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ===================== BOOK APPOINTMENT ===================== */
router.post("/appointment", auth, async (req, res) => {
  try {
    if (req.user.role !== "patient") {
      return res.status(403).json({ message: "Access denied" });
    }

    const { doctorId, date } = req.body;

    if (!doctorId || !date) {
      return res.status(400).json({ message: "Doctor and date required" });
    }

    const appointment = new Appointment({
      patientId: req.user.id,
      doctorId,
      date,
      status: "pending"
    });

    await appointment.save();

    res.status(201).json({ message: "Appointment booked", appointment });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ===================== VIEW MY APPOINTMENTS ===================== */
router.get("/appointments", auth, async (req, res) => {
  try {
    if (req.user.role !== "patient") {
      return res.status(403).json({ message: "Access denied" });
    }

    const appointments = await Appointment.find({
      patientId: req.user.id
    });

    res.status(200).json(appointments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
