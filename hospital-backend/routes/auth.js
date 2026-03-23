import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import User from "../models/User.js";
import upload from "../middleware/upload.js";

const router = express.Router();


/* ===================== REGISTER ===================== */
router.post(
  "/register",
  upload.single("profileImage"), // 👈 multer
  async (req, res) => {
    try {
      const { firstName, lastName, email, phone, nic, dob, gender, password, role, doctorDepartment } = req.body;

      if (!firstName || !lastName || !email || !phone || !nic || !dob || !gender || !password) {
        return res.status(400).json({ message: "All fields required" });
      }

      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const newUser = new User({
        firstName,
        lastName,
        email,
        phone,
        nic,
        dob,
        gender,
        password: hashedPassword,
        role: role || "patient",
        doctorDepartment,
        profileImage: req.file ? req.file.path : null
      });

      await newUser.save();

      res.status(201).json({
        message: "User registered successfully",
        user: {
          name: `${newUser.firstName} ${newUser.lastName}`,
          role: newUser.role,
          profileImage: newUser.profileImage
        }
      });

    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

/* ===================== LOGIN ===================== */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid user" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    /* ---------- Nodemailer ---------- */
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS
      }
    });

    await transporter.sendMail({
      from: process.env.MAIL_USER,
      to: user.email,
      subject: "Login Successful",
      text: `Hello ${user.name}, you have successfully logged in.`
    });

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        role: user.role,
        profileImage: user.profileImage
      }
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ===================== GET PROFILE ===================== */
router.get("/me", async (req, res) => {
  try {
    const { email } = req.query;   // ❗ GET should use query, not body

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const user = await User.findOne({ email }).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(user);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ===================== UPDATE PROFILE ===================== */
router.put("/profile", async (req, res) => {
  try {
    const { email, name } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.name = name || user.name;
    await user.save();

    res.status(200).json({ message: "Profile updated successfully" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ===================== LOGOUT ===================== */
router.post("/logout", (req, res) => {
  res.json({ message: "Logout successful (delete token on client)" });
});

export default router;
