import express from "express";
import ClientCategory from "../models/ClientCategory.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

export const DEFAULT_9_CATEGORIES = [
  {
    title: "Multinational Companies",
    order: 1,
    companies: [
      "Grameen Phone Ltd.",
      "Grameenphone IT Ltd.",
      "Holcim Cement (Bangladesh) Ltd.",
      "Bayer Crops Science Limited",
      "Grameen Telecom",
      "Grameen Danone Foods Ltd.",
      "Grameen Distribution Limited",
      "Grameen Shakti Samajik Babosa Limited",
      "Grameen Anergy Limited",
      "Grameen Shakti",
    ],
  },
  {
    title: "Group Companies",
    order: 2,
    companies: [
      "Baly Group of Company",
      "Nur & Nahar Group of Company",
      "NEN Group of Company",
      "Shafiul Alam Steel Mills Group of Company",
      "Fariha Spinning Mills & Textile Mills Ltd. Group of company",
      "K. Ali Group of Industries",
      "Urmi Group of Company",
      "Ezzy Group of Company",
      "Lucky Group of Company",
      "Shamoli Garments Ltd. Group of Company",
    ],
  },
  {
    title: "100% Foreign Shareholder Company",
    order: 3,
    companies: [
      "The Delegation of European Union",
      "Fullcharm Fashions Knitwear Ltd.",
      "Vanessa Enterprise Ltd.",
      "Scomi Oiltools Limited",
      "Caigle Bangladesh Trading Ltd.",
      "Fucheng Enterprise Ltd.",
      "Xing Sheng (HK) Bangladesh Ltd.",
    ],
  },
  {
    title: "100% Foreign Liaison Office",
    order: 4,
    companies: [
      "Triton Textile Limited",
      "VF Asia Limited",
      "Vinarco Services (Thailand) Ltd.",
      "ECOM Agro industrial Asia Pte. Ltd.",
      "Sun fortune Private Ltd.",
      "Consulting Services International Ltd.",
      "Li & Fung (Bangladesh) Ltd.",
    ],
  },
  {
    title: "Pharmaceuticals Companies",
    order: 5,
    companies: [
      "Rephco Pharmaceuticals Ltd.",
      "Sanofi Aventis Limited",
      "Bangladesh Hospital Services Ltd.",
      "Inbiz Chemotic Limited",
      "Rockea Chemical Ind. Limited",
    ],
  },
  {
    title: "100% Export Oriented Garments Companies",
    order: 6,
    companies: [
      "ASRO Fashion Limited",
      "Doel House Limited",
      "Mercury Knitwear (Pvt.) Ltd.",
      "Mercury Appeals (Pvt.) Limited",
      "Pole Star Apparels (Pvt.) Ltd.",
      "ABR Sweaters Limited",
      "Asia Appeals Manufacturing Co. Limited",
      "Myth Limited",
      "Sungarh Textile Ltd.",
    ],
  },
  {
    title: "Developers Companies",
    order: 7,
    companies: [
      "Eastern Housing Limited",
      "Assurance Development Ltd.",
      "Navana Real Estate Ltd.",
      "Concord Real Estate & Building Products Ltd.",
    ],
  },
  {
    title: "Banks, Financial Institutions & Insurance",
    order: 8,
    companies: [
      "Prime Bank Limited",
      "BRAC Bank Limited",
      "Green Delta Insurance Company Ltd.",
      "Delta Life Insurance Company Ltd.",
    ],
  },
  {
    title: "Other Prestigious Clients",
    order: 9,
    companies: [
      "Bengal Meat Processing Industries Ltd.",
      "ACI Logistics Limited (Shwapno)",
      "Pran-RFL Group",
      "Meghna Group of Industries",
    ],
  },
];

const seedDefaultClientCategories = async () => {
  const count = await ClientCategory.countDocuments();
  if (count === 0) {
    await ClientCategory.insertMany(DEFAULT_9_CATEGORIES);
  }
};

// Checks that `order` is a permutation of [0..length-1]
const isPermutation = (order, length) => {
  if (!Array.isArray(order) || order.length !== length) return false;
  const seen = new Array(length).fill(false);
  for (const v of order) {
    if (!Number.isInteger(v) || v < 0 || v >= length || seen[v]) return false;
    seen[v] = true;
  }
  return true;
};

// Get all 9 client categories and their clients (public)
router.get("/", async (req, res) => {
  try {
    await seedDefaultClientCategories();
    const categories = await ClientCategory.find().sort({ order: 1 });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: "Server error fetching client categories." });
  }
});

// Add new client to an existing category (admin cannot add new categories, only clients under existing 9)
router.post("/:categoryId/client", authenticateToken, async (req, res) => {
  try {
    const { clientName } = req.body;
    if (!clientName || !clientName.trim()) {
      return res.status(400).json({ message: "Client name is required." });
    }

    const category = await ClientCategory.findById(req.params.categoryId);
    if (!category) {
      return res.status(404).json({ message: "Client category not found." });
    }

    if (!category.companies.includes(clientName.trim())) {
      category.companies.push(clientName.trim());
      await category.save();
    }

    res.status(201).json(category);
  } catch (err) {
    console.error("Add client error:", err);
    res.status(500).json({ message: "Server error adding client." });
  }
});

// Update client in a category
router.put("/:categoryId/client/:clientIndex", authenticateToken, async (req, res) => {
  try {
    const { clientName } = req.body;
    const index = parseInt(req.params.clientIndex, 10);
    const category = await ClientCategory.findById(req.params.categoryId);
    if (!category) return res.status(404).json({ message: "Category not found." });

    if (isNaN(index) || index < 0 || index >= category.companies.length) {
      return res.status(404).json({ message: "Invalid client index." });
    }

    category.companies[index] = clientName.trim();
    await category.save();
    res.json(category);
  } catch (err) {
    res.status(500).json({ message: "Server error updating client." });
  }
});

// Reorder clients within a category (Admin / Moderator) — order is the new sequence of old indexes
router.put("/:categoryId/clients/reorder", authenticateToken, async (req, res) => {
  try {
    const category = await ClientCategory.findById(req.params.categoryId);
    if (!category) return res.status(404).json({ message: "Category not found." });

    const { order } = req.body;
    if (!isPermutation(order, category.companies.length)) {
      return res.status(400).json({ message: "Invalid order list." });
    }

    const current = category.companies.map((c) => String(c));
    category.companies = order.map((i) => current[i]);
    await category.save();
    res.json(category);
  } catch (err) {
    console.error("Reorder clients error:", err);
    res.status(500).json({ message: "Server error reordering clients." });
  }
});

// Remove a client from a category
router.delete("/:categoryId/client/:clientIndex", authenticateToken, async (req, res) => {
  try {
    const index = parseInt(req.params.clientIndex, 10);
    const category = await ClientCategory.findById(req.params.categoryId);
    if (!category) return res.status(404).json({ message: "Category not found." });

    if (isNaN(index) || index < 0 || index >= category.companies.length) {
      return res.status(404).json({ message: "Invalid client index." });
    }

    category.companies.splice(index, 1);
    await category.save();
    res.json(category);
  } catch (err) {
    res.status(500).json({ message: "Server error removing client." });
  }
});

export default router;
