import express from "express";
import Appointment from "../models/Appointment.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

// Public CTA route: schedule appointment from website
router.post("/public/book", async (req, res) => {
  try {
    const { contactType, contactValue, date, time, name, service } = req.body;
    if (!contactValue || !date || !time) {
      return res.status(400).json({ message: "Contact details, date, and time are required." });
    }

    const appointment = await Appointment.create({
      contactType: contactType || "email",
      contactValue: contactValue.trim(),
      name: name ? String(name).trim() : "",
      service: service ? String(service).trim() : "",
      date,
      time,
      completed: false,
      isDeleted: false,
    });

    res.status(201).json({
      message: "Appointment booked successfully.",
      appointment,
    });
  } catch (err) {
    console.error("Public booking error:", err);
    res.status(500).json({ message: "Server error scheduling appointment." });
  }
});

// Admin list appointments (active appointments by default, or trash)
router.get("/", authenticateToken, async (req, res) => {
  try {
    const { trash, completed, date, sort } = req.query;
    const filter = {};

    if (trash === "true") {
      filter.isDeleted = true;
    } else {
      filter.isDeleted = false;
    }

    if (completed !== undefined && completed !== "") {
      filter.completed = completed === "true";
    }

    if (date) {
      filter.date = date;
    }

    // Pending meetings always come first, then completed ones.
    const sortMap = {
      newest: { completed: 1, date: -1, createdAt: -1 },
      oldest: { completed: 1, date: 1, createdAt: 1 },
    };
    const sortOption = sortMap[sort] || { completed: 1, createdAt: -1 };

    const appointments = await Appointment.find(filter).sort(sortOption);
    res.json(appointments);
  } catch (err) {
    console.error("Fetch appointments error:", err);
    res.status(500).json({ message: "Server error fetching appointments." });
  }
});

// Admin create appointment manually
router.post("/", authenticateToken, async (req, res) => {
  try {
    const { contactType, contactValue, date, time, completed, name, service } = req.body;
    if (!date || !time) {
      return res.status(400).json({ message: "Date and time are required." });
    }

    const appointment = await Appointment.create({
      contactType: contactType || "email",
      contactValue: contactValue ? String(contactValue).trim() : "",
      name: name ? String(name).trim() : "",
      service: service ? String(service).trim() : "",
      date,
      time,
      completed: Boolean(completed),
      isDeleted: false,
    });

    res.status(201).json(appointment);
  } catch (err) {
    res.status(500).json({ message: "Server error creating appointment." });
  }
});

// Admin edit appointment (name, service, date, time, completed status, contact)
router.put("/:id", authenticateToken, async (req, res) => {
  try {
    const { date, time, completed, contactValue, contactType, name, service } = req.body;
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found." });
    }

    if (date !== undefined) appointment.date = date;
    if (time !== undefined) appointment.time = time;
    if (completed !== undefined) appointment.completed = completed;
    if (contactValue !== undefined) appointment.contactValue = contactValue;
    if (contactType !== undefined) appointment.contactType = contactType;
    if (name !== undefined) appointment.name = name;
    if (service !== undefined) appointment.service = service;

    await appointment.save();
    res.json(appointment);
  } catch (err) {
    res.status(500).json({ message: "Server error updating appointment." });
  }
});

// Admin soft delete appointment -> Move to trash with 30-day auto expiry
router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found." });
    }

    appointment.isDeleted = true;
    appointment.deletedAt = new Date();
    await appointment.save();

    res.json({ message: "Appointment moved to trash (auto-permanently deleted in 30 days)." });
  } catch (err) {
    res.status(500).json({ message: "Server error deleting appointment." });
  }
});

// Admin recover appointment from trash
router.post("/:id/recover", authenticateToken, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found in trash." });
    }

    appointment.isDeleted = false;
    appointment.deletedAt = null;
    await appointment.save();

    res.json({ message: "Appointment successfully recovered.", appointment });
  } catch (err) {
    res.status(500).json({ message: "Server error recovering appointment." });
  }
});

// Admin permanent delete immediately
router.delete("/:id/permanent", authenticateToken, async (req, res) => {
  try {
    await Appointment.findByIdAndDelete(req.params.id);
    res.json({ message: "Appointment permanently deleted." });
  } catch (err) {
    res.status(500).json({ message: "Server error permanently deleting appointment." });
  }
});

export default router;
