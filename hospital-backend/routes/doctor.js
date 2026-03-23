import express from "express";
import Appointment from "../models/Appointment.js";
import User from "../models/User.js";
import { auth } from "../middleware/auth.js";

const router = express.Router();

/* ===================== DOCTOR PROFILE ===================== */
router.get("/profile", auth, async (req, res) => {
  try {
    if (req.user.role !== "doctor") {
      return res.status(403).json({ message: "Access denied" });
    }

    const doctor = await User.findById(req.user.id).select("-password");

    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    res.status(200).json(doctor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ===================== VIEW APPOINTMENTS ===================== */
router.get("/appointments", auth, async (req, res) => {
  try {
    if (req.user.role !== "doctor") {
      return res.status(403).json({ message: "Access denied" });
    }

    const appointments = await Appointment.find({
      doctorId: req.user.id
    });

    res.status(200).json(appointments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ===================== APPROVE APPOINTMENT ===================== */
router.put("/appointment/:id/approve", auth, async (req, res) => {
  try {
    if (req.user.role !== "doctor") {
      return res.status(403).json({ message: "Access denied" });
    }

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    appointment.status = "approved";
    await appointment.save();

    res.status(200).json({ message: "Appointment approved" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ===================== COMPLETE APPOINTMENT ===================== */
router.put("/appointment/:id/complete", auth, async (req, res) => {
  try {
    if (req.user.role !== "doctor") {
      return res.status(403).json({ message: "Access denied" });
    }

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    appointment.status = "completed";
    await appointment.save();

    res.status(200).json({ message: "Appointment marked as completed" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
