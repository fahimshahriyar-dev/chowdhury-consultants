import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import SystemSettings from "../models/SystemSettings.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

const getSignupCode = async () => {
  let setting = await SystemSettings.findOne({ key: "signup_code" });
  if (!setting) {
    setting = await SystemSettings.create({
      key: "signup_code",
      value: "#CC-2002",
    });
  }
  return setting.value;
};

// Sign In
router.post("/signin", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials." });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Sign in error:", err);
    res.status(500).json({ message: "Server error during sign in." });
  }
});

// Sign Up
router.post("/signup", async (req, res) => {
  try {
    const { name, email, phone, password, retypePassword, signupCode } = req.body;

    if (!name || !email || !phone || !password || !signupCode) {
      return res.status(400).json({ message: "All fields are required." });
    }

    if (password !== retypePassword) {
      return res.status(400).json({ message: "Passwords do not match." });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters." });
    }

    // Verify signup code
    const validCode = await getSignupCode();
    if (signupCode.trim() !== validCode.trim()) {
      return res.status(400).json({ message: "Invalid signup code." });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(400).json({ message: "User with this email already exists." });
    }

    // 1st user is admin; subsequent users are moderator
    const totalUsers = await User.countDocuments();
    const role = totalUsers === 0 ? "admin" : "moderator";

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      password: hashedPassword,
      role,
    });

    const token = jwt.sign(
      { id: newUser._id, role: newUser.role },
      process.env.JWT_SECRET || "chowdhury_consultants_super_secret_jwt_key_2026_xyz",
      { expiresIn: "7d" }
    );

    res.status(201).json({
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role,
      },
      message: `Account created successfully as ${role}.`,
    });
  } catch (err) {
    console.error("Sign up error:", err);
    res.status(500).json({ message: "Server error during sign up." });
  }
});

// Get Current User Profile
router.get("/me", authenticateToken, async (req, res) => {
  try {
    let signupCode = null;
    if (req.user.role === "admin") {
      signupCode = await getSignupCode();
    }
    res.json({
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        phone: req.user.phone,
        role: req.user.role,
      },
      signupCode,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error fetching profile." });
  }
});

export default router;
