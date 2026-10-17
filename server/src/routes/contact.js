import express from "express";
import multer from "multer";
import ContactInfo from "../models/ContactInfo.js";
import { authenticateToken } from "../middleware/auth.js";
import { uploadToCloudinary } from "../config/cloudinary.js";

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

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
  upload.single("buildingImage"),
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

      if (req.file) {
        const uploadRes = await uploadToCloudinary(req.file.buffer, "contact");
        contact.buildingImage = uploadRes.secure_url;
      } else if (req.body.imageUrl !== undefined) {
        contact.buildingImage = req.body.imageUrl;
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
