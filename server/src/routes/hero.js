import express from "express";
import Hero from "../models/Hero.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

// Get Hero content (public)
router.get("/", async (req, res) => {
  try {
    let hero = await Hero.findOne();
    if (!hero) {
      hero = await Hero.create({
        title: "Premier Corporate, Tax & Legal Advisory in Bangladesh",
        subtitle:
          "Trusted tax assessment, VAT compliance, corporate law, and RJSC advisory for leading multinationals and enterprises.",
      });
    }
    res.json(hero);
  } catch (err) {
    res.status(500).json({ message: "Server error fetching hero data." });
  }
});

// Update Hero content (Admin & Moderator)
router.put("/", authenticateToken, async (req, res) => {
  try {
    const { title, subtitle } = req.body;
    let hero = await Hero.findOne();
    if (!hero) {
      hero = new Hero();
    }

    if (title !== undefined) hero.title = title;
    if (subtitle !== undefined) hero.subtitle = subtitle;

    await hero.save();
    res.json(hero);
  } catch (err) {
    res.status(500).json({ message: "Server error updating hero data." });
  }
});

export default router;
