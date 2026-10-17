import express from "express";
import mongoose from "mongoose";
import ServiceCategory from "../models/ServiceCategory.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

const seedDefaultServices = async () => {
  const count = await ServiceCategory.countDocuments();
  if (count === 0) {
    const defaults = [
      {
        order: 1,
        badge: "Corporate & Foreign Investment",
        title: "Local, Multinational & Joint Venture Company Services",
        shortDesc:
          "Comprehensive secretarial, corporate taxation, NBR exemptions, RJSC filings, and legal compliance.",
        services: [
          "Secretarial Works (RJSC)",
          "Trade License",
          "Chamber of Commerce Membership",
          "IRC & ERC registration & renewal",
          "VAT registration (Local & Import)",
          "Trade Mark, Patents registration",
          "BOI registration / Enlistment",
          "Corporate Tax Service",
          "Corporate VAT service",
          "Tax exemption from NBR",
          "Company’s Accounting service",
          "Company’s Quarterly accounts service",
          "Tax Holiday permission from NBR",
          "Bonded warehouse License",
          "Labor Court permission approval / renewal",
          "BSTI Registration",
          "Legal Service of Court",
          "Provident Fund approval from NBR",
          "Gratuity Fund approval from NBR",
          "Pension Fund approval from NBR",
          "Workers PP Fund approval from NBR",
        ],
      },
      {
        order: 2,
        badge: "Liaison & Branch Offices",
        title: "Liaison & Branch Office (Local & Foreign) Advisory",
        shortDesc:
          "End-to-end BIDA/BOI approvals, 18B BB permissions, foreign exchange compliance, and audit.",
        services: [
          "Liaison / Branch Office BOI Permission",
          "18B permission from Bangladesh Bank",
          "Annual Permission renewal",
          "Quarterly accounts service",
          "Corporate Tax Service",
          "Corporate VAT service",
          "Company’s other legal matters",
        ],
        executives: [
          "Md. Wahab Hossain Chowdhury (CA CC, ITP)",
          "Advocate Md. Shahidul Islam Chowdhury (M.A. LLB)",
          "Md. Moniruzzaman, FCA",
          "Md. Humayun Kabir, FCA",
        ],
      },
      {
        order: 3,
        badge: "Personal & Expat Taxation",
        title: "Individual & Expat Taxation Services",
        shortDesc:
          "Work permits, security clearances, visa processing, and specialized expatriate tax compliance.",
        services: [
          "Work Permit from BIDA / BEPZA",
          "Security Clearance from Ministry of Home Affairs",
          "Visa recommendation and Extension (A3 / E / PI)",
          "Individual Tax Assessment & Return Filing",
          "Expatriate Tax Planning & Compliance",
        ],
      },
    ];
    await ServiceCategory.insertMany(defaults);
  }
};

const TRASH_RETENTION_DAYS = 30;

// Permanently remove sections that have been in trash longer than the retention period
const purgeExpiredTrash = async () => {
  const cutoff = new Date(Date.now() - TRASH_RETENTION_DAYS * 24 * 60 * 60 * 1000);
  await ServiceCategory.deleteMany({ deletedAt: { $ne: null, $lt: cutoff } });
};

// Get all service sections and services (public)
router.get("/", async (req, res) => {
  try {
    await seedDefaultServices();
    await purgeExpiredTrash();
    const categories = await ServiceCategory.find({ deletedAt: null }).sort({
      order: 1,
      createdAt: 1,
    });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: "Server error fetching services." });
  }
});

// Get trashed sections (Admin / Moderator)
router.get("/trash", authenticateToken, async (req, res) => {
  try {
    await purgeExpiredTrash();
    const trashed = await ServiceCategory.find({ deletedAt: { $ne: null } }).sort({
      deletedAt: -1,
    });
    res.json(trashed);
  } catch (err) {
    res.status(500).json({ message: "Server error fetching trash." });
  }
});

// Reorder sections (Admin / Moderator) — accepts ids in the desired display order
router.put("/reorder", authenticateToken, async (req, res) => {
  try {
    const { ids } = req.body;
    if (
      !Array.isArray(ids) ||
      ids.length === 0 ||
      !ids.every((id) => mongoose.isValidObjectId(id))
    ) {
      return res.status(400).json({ message: "Ordered list of section ids is required." });
    }

    const operations = ids.map((id, index) => ({
      updateOne: {
        filter: { _id: id },
        update: { order: index + 1 },
      },
    }));

    await ServiceCategory.bulkWrite(operations);
    res.json({ message: "Section order updated successfully." });
  } catch (err) {
    console.error("Reorder sections error:", err);
    res.status(500).json({ message: "Server error reordering sections." });
  }
});

// Reorder services inside a section (Admin / Moderator)
router.put("/section/:id/services/reorder", authenticateToken, async (req, res) => {
  try {
    const { services } = req.body;
    if (!Array.isArray(services) || !services.every((s) => typeof s === "string")) {
      return res.status(400).json({ message: "Ordered list of services is required." });
    }

    const section = await ServiceCategory.findById(req.params.id);
    if (!section) return res.status(404).json({ message: "Section not found." });

    const current = (section.services || []).map((s) => String(s));
    const sameList =
      services.length === current.length &&
      [...services].sort().join("\u0000") === [...current].sort().join("\u0000");
    if (!sameList) {
      return res
        .status(400)
        .json({ message: "Service list does not match the section's services." });
    }

    section.services = services;
    await section.save();
    res.json(section);
  } catch (err) {
    console.error("Reorder services error:", err);
    res.status(500).json({ message: "Server error reordering services." });
  }
});

// Create new section (category)
router.post("/section", authenticateToken, async (req, res) => {
  try {
    const { title, badge, shortDesc, services } = req.body;
    if (!title) {
      return res.status(400).json({ message: "Section title is required." });
    }

    const count = await ServiceCategory.countDocuments();
    const newSection = await ServiceCategory.create({
      title: title.trim(),
      badge: badge ? badge.trim() : "",
      shortDesc: shortDesc ? shortDesc.trim() : "",
      services: Array.isArray(services) ? services : [],
      order: count + 1,
    });

    res.status(201).json(newSection);
  } catch (err) {
    console.error("Create section error:", err);
    res.status(500).json({ message: "Server error creating service section." });
  }
});

// Update section
router.put("/section/:id", authenticateToken, async (req, res) => {
  try {
    const { title, badge, shortDesc, services } = req.body;
    const section = await ServiceCategory.findById(req.params.id);
    if (!section) {
      return res.status(404).json({ message: "Section not found." });
    }

    if (title !== undefined) section.title = title.trim();
    if (badge !== undefined) section.badge = badge.trim();
    if (shortDesc !== undefined) section.shortDesc = shortDesc.trim();
    if (services !== undefined && Array.isArray(services)) {
      section.services = services;
    }

    await section.save();
    res.json(section);
  } catch (err) {
    res.status(500).json({ message: "Server error updating section." });
  }
});

// Move section to trash (soft delete)
router.delete("/section/:id", authenticateToken, async (req, res) => {
  try {
    const section = await ServiceCategory.findByIdAndUpdate(
      req.params.id,
      { deletedAt: new Date() },
      { new: true }
    );
    if (!section) return res.status(404).json({ message: "Section not found." });
    res.json({ message: "Section moved to trash. It can be restored within 30 days." });
  } catch (err) {
    res.status(500).json({ message: "Server error deleting section." });
  }
});

// Restore section from trash
router.post("/section/:id/restore", authenticateToken, async (req, res) => {
  try {
    const section = await ServiceCategory.findByIdAndUpdate(
      req.params.id,
      { deletedAt: null },
      { new: true }
    );
    if (!section) return res.status(404).json({ message: "Section not found." });
    res.json({ message: "Section restored successfully.", section });
  } catch (err) {
    res.status(500).json({ message: "Server error restoring section." });
  }
});

// Permanently delete section from trash
router.delete("/section/:id/permanent", authenticateToken, async (req, res) => {
  try {
    await ServiceCategory.findByIdAndDelete(req.params.id);
    res.json({ message: "Section permanently deleted." });
  } catch (err) {
    res.status(500).json({ message: "Server error deleting section." });
  }
});

// Add service to an existing section
router.post("/section/:id/service", authenticateToken, async (req, res) => {
  try {
    const { service } = req.body;
    if (!service || !service.trim()) {
      return res.status(400).json({ message: "Service name is required." });
    }

    const section = await ServiceCategory.findById(req.params.id);
    if (!section) return res.status(404).json({ message: "Section not found." });

    section.services.push(service.trim());
    await section.save();
    res.json(section);
  } catch (err) {
    res.status(500).json({ message: "Server error adding service." });
  }
});

// Delete service from section
router.delete("/section/:id/service/:serviceIndex", authenticateToken, async (req, res) => {
  try {
    const index = parseInt(req.params.serviceIndex, 10);
    const section = await ServiceCategory.findById(req.params.id);
    if (!section) return res.status(404).json({ message: "Section not found." });

    if (isNaN(index) || index < 0 || index >= section.services.length) {
      return res.status(404).json({ message: "Invalid service index." });
    }

    section.services.splice(index, 1);
    await section.save();
    res.json(section);
  } catch (err) {
    res.status(500).json({ message: "Server error deleting service." });
  }
});

export default router;
