import express from "express";
import multer from "multer";
import mongoose from "mongoose";
import Work from "../models/Work.js";
import { authenticateToken } from "../middleware/auth.js";
import { uploadToCloudinary, uploadVideoToCloudinary } from "../config/cloudinary.js";

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB limit per file
  fileFilter: (req, file, cb) => {
    if (file.fieldname === "video") {
      if (file.mimetype.startsWith("video/")) return cb(null, true);
      return cb(new Error("Only video files are allowed for the video field."));
    }
    if (file.mimetype.startsWith("image/")) return cb(null, true);
    cb(new Error("Only image files are allowed."));
  },
});

const workUpload = upload.fields([
  { name: "images", maxCount: 10 },
  { name: "video", maxCount: 1 },
]);

// Seed initial works if database is empty
const seedDefaultWorks = async () => {
  const count = await Work.countDocuments();
  if (count === 0) {
    const defaults = [
      {
        company: "Apex Holdings Ltd.",
        service: "Income Tax Advisory & Filing",
        images: [
          "https://picsum.photos/seed/work1_1/600/400",
          "https://picsum.photos/seed/work1_2/600/400",
          "https://picsum.photos/seed/work1_3/600/400",
          "https://picsum.photos/seed/work1_4/600/400",
          "https://picsum.photos/seed/work1_5/600/400",
        ],
        order: 1,
      },
      {
        company: "Grameen Telecom",
        service: "Corporate Audit & VAT Compliance",
        images: [
          "https://picsum.photos/seed/work2_1/600/400",
          "https://picsum.photos/seed/work2_2/600/400",
          "https://picsum.photos/seed/work2_3/600/400",
          "https://picsum.photos/seed/work2_4/600/400",
        ],
        order: 2,
      },
      {
        company: "Beximco Pharma",
        service: "Financial Restructuring & Advisory",
        images: [
          "https://picsum.photos/seed/work3_1/600/400",
          "https://picsum.photos/seed/work3_2/600/400",
          "https://picsum.photos/seed/work3_3/600/400",
        ],
        order: 3,
      },
      {
        company: "Square Group",
        service: "Tax Assessment & Appellate Representation",
        images: [
          "https://picsum.photos/seed/work4_1/600/400",
          "https://picsum.photos/seed/work4_2/600/400",
          "https://picsum.photos/seed/work4_3/600/400",
          "https://picsum.photos/seed/work4_4/600/400",
          "https://picsum.photos/seed/work4_5/600/400",
          "https://picsum.photos/seed/work4_6/600/400",
        ],
        order: 4,
      },
      {
        company: "Brac Bank",
        service: "Regulatory Compliance & Risk Assessment",
        images: [
          "https://picsum.photos/seed/work5_1/600/400",
          "https://picsum.photos/seed/work5_2/600/400",
          "https://picsum.photos/seed/work5_3/600/400",
          "https://picsum.photos/seed/work5_4/600/400",
        ],
        order: 5,
      },
      {
        company: "Walton Hi-Tech",
        service: "Transfer Pricing & Legal Consultancy",
        images: [
          "https://picsum.photos/seed/work6_1/600/400",
          "https://picsum.photos/seed/work6_2/600/400",
          "https://picsum.photos/seed/work6_3/600/400",
          "https://picsum.photos/seed/work6_4/600/400",
          "https://picsum.photos/seed/work6_5/600/400",
        ],
        order: 6,
      },
      {
        company: "City Group",
        service: "Corporate Tax Return & Advisory",
        images: [
          "https://picsum.photos/seed/work7_1/600/400",
          "https://picsum.photos/seed/work7_2/600/400",
          "https://picsum.photos/seed/work7_3/600/400",
        ],
        order: 7,
      },
      {
        company: "Akij Group",
        service: "Customs Duty & Bond Compliance",
        images: [
          "https://picsum.photos/seed/work8_1/600/400",
          "https://picsum.photos/seed/work8_2/600/400",
          "https://picsum.photos/seed/work8_3/600/400",
          "https://picsum.photos/seed/work8_4/600/400",
        ],
        order: 8,
      },
    ];
    await Work.insertMany(defaults);
  }
};

const TRASH_RETENTION_DAYS = 30;

// Permanently remove works that have been in trash longer than the retention period
const purgeExpiredTrash = async () => {
  const cutoff = new Date(Date.now() - TRASH_RETENTION_DAYS * 24 * 60 * 60 * 1000);
  await Work.deleteMany({ deletedAt: { $ne: null, $lt: cutoff } });
};

// Get all works (public)
router.get("/", async (req, res) => {
  try {
    await seedDefaultWorks();
    await purgeExpiredTrash();
    const works = await Work.find({ deletedAt: null }).sort({ order: 1, createdAt: -1 });
    res.json(works);
  } catch (err) {
    res.status(500).json({ message: "Server error fetching works." });
  }
});

// Get trashed works (Admin / Moderator)
router.get("/trash", authenticateToken, async (req, res) => {
  try {
    await purgeExpiredTrash();
    const trashed = await Work.find({ deletedAt: { $ne: null } }).sort({ deletedAt: -1 });
    res.json(trashed);
  } catch (err) {
    res.status(500).json({ message: "Server error fetching trash." });
  }
});

// Reorder works (Admin / Moderator) — accepts ids in the desired display order
router.put("/reorder", authenticateToken, async (req, res) => {
  try {
    const { ids } = req.body;
    if (
      !Array.isArray(ids) ||
      ids.length === 0 ||
      !ids.every((id) => mongoose.isValidObjectId(id))
    ) {
      return res.status(400).json({ message: "Ordered list of work ids is required." });
    }

    const operations = ids.map((id, index) => ({
      updateOne: {
        filter: { _id: id },
        update: { order: index + 1 },
      },
    }));

    await Work.bulkWrite(operations);
    res.json({ message: "Work order updated successfully." });
  } catch (err) {
    console.error("Reorder works error:", err);
    res.status(500).json({ message: "Server error reordering works." });
  }
});

// Add new work (Admin / Moderator) with image upload or image URLs
router.post(
  "/",
  authenticateToken,
  workUpload,
  async (req, res) => {
    try {
      const { company, service } = req.body;
      let existingImages = req.body.existingImages;
      let imageUrls = [];

      if (existingImages) {
        if (typeof existingImages === "string") {
          try {
            imageUrls = JSON.parse(existingImages);
          } catch {
            imageUrls = [existingImages];
          }
        } else if (Array.isArray(existingImages)) {
          imageUrls = existingImages;
        }
      }

      const imageFiles = (req.files && req.files.images) || [];
      for (const file of imageFiles) {
        const uploadRes = await uploadToCloudinary(file.buffer, "works");
        imageUrls.push(uploadRes.secure_url);
      }

      let videoUrl = "";
      const videoFile = req.files && req.files.video && req.files.video[0];
      if (videoFile) {
        const uploadRes = await uploadVideoToCloudinary(videoFile.buffer, "works");
        videoUrl = uploadRes.secure_url;
      }

      const total = await Work.countDocuments();
      const newWork = await Work.create({
        company: company ? company.trim() : "Untitled Company",
        service: service ? service.trim() : "Advisory Service",
        images: imageUrls,
        video: videoUrl,
        order: total + 1,
      });

      res.status(201).json(newWork);
    } catch (err) {
      console.error("Create work error:", err);
      res.status(500).json({ message: "Server error adding work." });
    }
  }
);

// Edit work
router.put(
  "/:id",
  authenticateToken,
  workUpload,
  async (req, res) => {
    try {
      const work = await Work.findById(req.params.id);
      if (!work) return res.status(404).json({ message: "Work item not found." });

      const { company, service } = req.body;
      let existingImages = req.body.existingImages;
      let imageUrls = [];

      if (existingImages) {
        if (typeof existingImages === "string") {
          try {
            imageUrls = JSON.parse(existingImages);
          } catch {
            imageUrls = [existingImages];
          }
        } else if (Array.isArray(existingImages)) {
          imageUrls = existingImages;
        }
      }

      const imageFiles = (req.files && req.files.images) || [];
      for (const file of imageFiles) {
        const uploadRes = await uploadToCloudinary(file.buffer, "works");
        imageUrls.push(uploadRes.secure_url);
      }

      const videoFile = req.files && req.files.video && req.files.video[0];
      if (videoFile) {
        const uploadRes = await uploadVideoToCloudinary(videoFile.buffer, "works");
        work.video = uploadRes.secure_url;
      } else if (req.body.existingVideo !== undefined) {
        work.video = req.body.existingVideo || "";
      }

      if (company !== undefined) work.company = company.trim();
      if (service !== undefined) work.service = service.trim();
      if (req.body.existingImages !== undefined || imageFiles.length > 0) {
        work.images = imageUrls;
      }

      await work.save();
      res.json(work);
    } catch (err) {
      console.error("Update work error:", err);
      res.status(500).json({ message: "Server error updating work." });
    }
  }
);

// Move work to trash (soft delete)
router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    const work = await Work.findByIdAndUpdate(
      req.params.id,
      { deletedAt: new Date() },
      { new: true }
    );
    if (!work) return res.status(404).json({ message: "Work item not found." });
    res.json({ message: "Work moved to trash. It can be restored within 30 days." });
  } catch (err) {
    res.status(500).json({ message: "Server error deleting work." });
  }
});

// Restore work from trash
router.post("/:id/restore", authenticateToken, async (req, res) => {
  try {
    const work = await Work.findByIdAndUpdate(
      req.params.id,
      { deletedAt: null },
      { new: true }
    );
    if (!work) return res.status(404).json({ message: "Work item not found." });
    res.json({ message: "Work restored successfully.", work });
  } catch (err) {
    res.status(500).json({ message: "Server error restoring work." });
  }
});

// Permanently delete work from trash
router.delete("/:id/permanent", authenticateToken, async (req, res) => {
  try {
    await Work.findByIdAndDelete(req.params.id);
    res.json({ message: "Work permanently deleted." });
  } catch (err) {
    res.status(500).json({ message: "Server error deleting work." });
  }
});

export default router;
