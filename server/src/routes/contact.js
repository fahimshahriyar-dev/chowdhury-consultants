import express from "express";
import multer from "multer";
import ContactInfo from "../models/ContactInfo.js";
import { authenticateToken } from "../middleware/auth.js";
import {
  uploadToCloudinary,
  uploadVideoToCloudinary,
} from "../config/cloudinary.js";

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.fieldname === "buildingVideo") {
      if (file.mimetype.startsWith("video/")) return cb(null, true);
      return cb(new Error("Only video files are allowed for the buildingVideo field."));
    }
    if (file.fieldname === "buildingImage") {
      if (file.mimetype.startsWith("image/")) return cb(null, true);
      return cb(new Error("Only image files are allowed for the buildingImage field."));
    }
    cb(new Error("Unexpected file field."));
  },
});

const mediaUpload = upload.fields([
  { name: "buildingImage", maxCount: 1 },
  { name: "buildingVideo", maxCount: 1 },
]);

const getMediaFile = (req, field) => {
  const files = req.files;
  return files && files[field] && files[field][0] ? files[field][0] : null;
};

const seedDefaultContact = async () => {
  let contact = await ContactInfo.findOne();
  if (!contact) {
    contact = await ContactInfo.create({
      emails: ["chowdhury_con@yahoo.com", "shahidul.chowdhury7@gmail.com"],
      phones: ["01711-426173", "01971-426173", "01917-929066", "0191-1803111"],
      addresses: [
        "Eastern Mansion, Room # 3/7 (3rd Floor), 67/9 Pioneer Road, Kakrail, Dhaka-1000",
      ],
      facebookUrl: "https://facebook.com",
      whatsappUrl:
        "https://api.whatsapp.com/send/?phone=8801711426173&text&type=phone_number&app_absent=0",
      buildingImage: "",
      buildingVideo: "",
      findUsAddress:
        "Eastern Mansion, Room # 3/7 (3rd Floor), 67/9 Pioneer Road, Kakrail, Dhaka-1000",
    });
  }
  return contact;
};

// Get Contact Info (public)
router.get("/", async (req, res) => {
  try {
    const contact = await seedDefaultContact();
    res.json(contact);
  } catch (err) {
    res.status(500).json({ message: "Server error fetching contact info." });
  }
});

// Update full contact info / building image / links (Admin & Moderator)
router.put(
  "/",
  authenticateToken,
  mediaUpload,
  async (req, res) => {
    try {
      const contact = await seedDefaultContact();
      const {
        emails,
        phones,
        addresses,
        facebookUrl,
        whatsappUrl,
        findUsAddress,
      } = req.body;

      if (emails !== undefined) {
        contact.emails = Array.isArray(emails) ? emails : JSON.parse(emails);
      }
      if (phones !== undefined) {
        contact.phones = Array.isArray(phones) ? phones : JSON.parse(phones);
      }
      if (addresses !== undefined) {
        contact.addresses = Array.isArray(addresses)
          ? addresses
          : JSON.parse(addresses);
      }
      if (facebookUrl !== undefined) contact.facebookUrl = facebookUrl;
      if (whatsappUrl !== undefined) contact.whatsappUrl = whatsappUrl;
      if (findUsAddress !== undefined) contact.findUsAddress = findUsAddress;

      const imageFile = getMediaFile(req, "buildingImage");
      if (imageFile) {
        const uploadRes = await uploadToCloudinary(imageFile.buffer, "contact");
        contact.buildingImage = uploadRes.secure_url;
      } else if (req.body.imageUrl !== undefined) {
        contact.buildingImage = req.body.imageUrl;
      }

      const videoFile = getMediaFile(req, "buildingVideo");
      if (videoFile) {
        const uploadRes = await uploadVideoToCloudinary(videoFile.buffer, "contact");
        contact.buildingVideo = uploadRes.secure_url;
      } else if (req.body.videoUrl !== undefined) {
        contact.buildingVideo = req.body.videoUrl;
      }

      await contact.save();
      res.json(contact);
    } catch (err) {
      console.error("Update contact info error:", err);
      res.status(500).json({ message: "Server error updating contact info." });
    }
  }
);

// Specific update for Find Us address (updates Hero.tsx's findus link)
router.put("/findus", authenticateToken, async (req, res) => {
  try {
    const { findUsAddress } = req.body;
    if (!findUsAddress || !findUsAddress.trim()) {
      return res.status(400).json({ message: "Address is required." });
    }

    const contact = await seedDefaultContact();
    contact.findUsAddress = findUsAddress.trim();
    await contact.save();

    res.json({
      message: "Find Us address updated successfully.",
      findUsAddress: contact.findUsAddress,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error updating Find Us address." });
  }
});

export default router;
