import express from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Appointment from "../models/Appointment.js";
import { auth } from "../middleware/auth.js";

const router = express.Router();

/* ===================== ADMIN DASHBOARD ===================== */
router.get("/dashboard", auth, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    const usersCount = await User.countDocuments();
    const appointmentsCount = await Appointment.countDocuments();

    res.status(200).json({
      users: usersCount,
      appointments: appointmentsCount
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ===================== VIEW ALL USERS ===================== */
router.get("/users", auth, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    const users = await User.find().select("-password");
    res.status(200).json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ===================== CREATE DOCTOR ===================== */
router.post("/create-doctor", auth, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    const { name, email, password } = req.body;

    const doctorExists = await User.findOne({ email });
    if (doctorExists) {
      return res.status(400).json({ message: "Doctor already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const doctor = new User({
      name,
      email,
      password: hashedPassword,
      role: "doctor"
    });

    await doctor.save();

    res.status(201).json({ message: "Doctor created successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ===================== VIEW ALL APPOINTMENTS ===================== */
router.get("/appointments", auth, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    const appointments = await Appointment.find();
    res.status(200).json(appointments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
