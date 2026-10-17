import express from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import SystemSettings from "../models/SystemSettings.js";
import { authenticateToken, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

// Update self profile (name, phone, optional password) - email is unchangeable
router.put("/profile", authenticateToken, async (req, res) => {
  try {
    const { name, phone, currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    if (name) user.name = name.trim();
    if (phone) user.phone = phone.trim();

    if (newPassword) {
      if (!currentPassword) {
        return res
          .status(400)
          .json({ message: "Current password is required to change password." });
      }
      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) {
        return res.status(400).json({ message: "Current password is incorrect." });
      }
      if (newPassword.length < 6) {
        return res
          .status(400)
          .json({ message: "New password must be at least 6 characters." });
      }
      user.password = await bcrypt.hash(newPassword, 10);
    }

    await user.save();

    res.json({
      message: "Profile updated successfully.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Profile update error:", err);
    res.status(500).json({ message: "Server error updating profile." });
  }
});

// Update Signup Code - ONLY ADMIN
router.put("/signup-code", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { signupCode } = req.body;
    if (!signupCode || !signupCode.trim()) {
      return res.status(400).json({ message: "Signup code cannot be empty." });
    }

    let setting = await SystemSettings.findOne({ key: "signup_code" });
    if (!setting) {
      setting = new SystemSettings({ key: "signup_code", value: signupCode.trim() });
    } else {
      setting.value = signupCode.trim();
    }
    await setting.save();

    res.json({
      message: "Signup code updated successfully.",
      signupCode: setting.value,
    });
  } catch (err) {
    console.error("Signup code update error:", err);
    res.status(500).json({ message: "Server error updating signup code." });
  }
});

// Get all team members (Admin & Moderator view)
router.get("/team", authenticateToken, async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: 1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Server error fetching team." });
  }
});

// Transfer Admin role to a Moderator (The current admin automatically becomes moderator)
router.put("/team/transfer-admin", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { targetUserId } = req.body;
    if (!targetUserId) {
      return res.status(400).json({ message: "Target user ID required." });
    }

    const targetUser = await User.findById(targetUserId);
    if (!targetUser) {
      return res.status(404).json({ message: "Target user not found." });
    }

    // Demote current admin
    await User.findByIdAndUpdate(req.user._id, { role: "moderator" });
    // Promote target user to admin
    targetUser.role = "admin";
    await targetUser.save();

    res.json({
      message: `Admin role successfully transferred to ${targetUser.name}. You are now a moderator.`,
      newRole: "moderator",
    });
  } catch (err) {
    console.error("Transfer admin error:", err);
    res.status(500).json({ message: "Server error transferring admin role." });
  }
});

// Remove a team member (Only admin can remove, and moderators cannot be removed if admin, moderators cannot remove admins)
router.delete("/team/:id", authenticateToken, async (req, res) => {
  try {
    const memberId = req.params.id;
    const targetUser = await User.findById(memberId);
    if (!targetUser) {
      return res.status(404).json({ message: "Team member not found." });
    }

    // Moderators cannot remove anyone or admin
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Only admin can remove team members." });
    }

    if (targetUser.role === "admin") {
      return res.status(400).json({ message: "Cannot delete the active admin." });
    }

    await User.findByIdAndDelete(memberId);
    res.json({ message: "Team member removed successfully." });
  } catch (err) {
    console.error("Remove team member error:", err);
    res.status(500).json({ message: "Server error removing team member." });
  }
});

export default router;
