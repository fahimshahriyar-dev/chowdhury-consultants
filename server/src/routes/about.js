import express from "express";
import multer from "multer";
import About from "../models/About.js";
import { authenticateToken } from "../middleware/auth.js";
import {
  uploadToCloudinary,
  uploadVideoToCloudinary,
} from "../config/cloudinary.js";
import {
  defaultCompanyFounder,
  defaultTeam,
} from "../data/aboutTeamData.js";

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.fieldname === "video") {
      if (file.mimetype.startsWith("video/")) return cb(null, true);
      return cb(new Error("Only video files are allowed for the video field."));
    }
    if (file.fieldname === "image") {
      if (file.mimetype.startsWith("image/")) return cb(null, true);
      return cb(new Error("Only image files are allowed for the image field."));
    }
    cb(new Error("Unexpected file field."));
  },
});

const mediaUpload = upload.fields([
  { name: "image", maxCount: 1 },
  { name: "video", maxCount: 1 },
]);

const getMediaFile = (req, field) => {
  const files = req.files;
  return files && files[field] && files[field][0] ? files[field][0] : null;
};

// Slider groups on About.tsx -> About model field names
const TEAM_GROUPS = {
  executives: "executives",
  managers: "managers",
  "assistant-managers": "assistantManagers",
  "support-staffs": "supportStaffs",
};

const getGroupKey = (group) => TEAM_GROUPS[group];

// All group slugs used by the admin Team & Partners trash
const ALL_GROUP_KEYS = [
  "members",
  "executives",
  "managers",
  "assistant-managers",
  "support-staffs",
];

// Resolves a group slug from the admin UI to a model field name
const getAnyGroupKey = (group) =>
  group === "members" ? "members" : TEAM_GROUPS[group];

const TRASH_RETENTION_DAYS = 30;

// Permanently remove people that have been in trash longer than the retention period
const purgeExpiredTrash = async (about) => {
  const cutoff = new Date(Date.now() - TRASH_RETENTION_DAYS * 24 * 60 * 60 * 1000);
  let changed = false;
  for (const key of ALL_GROUP_KEYS.map(getAnyGroupKey)) {
    const list = about[key];
    const kept = list.filter((p) => !p.deletedAt || new Date(p.deletedAt) >= cutoff);
    if (kept.length !== list.length) {
      about[key] = kept;
      changed = true;
    }
  }
  if (changed) await about.save();
};

// Maps an index in the visible (non-deleted) list to the underlying array index
const resolveVisibleIndex = (list, visibleIndex) => {
  let count = -1;
  for (let i = 0; i < list.length; i++) {
    if (!list[i].deletedAt) {
      count++;
      if (count === visibleIndex) return i;
    }
  }
  return -1;
};

// Maps an index in the deleted-only list of a group to the underlying array index
const resolveDeletedIndex = (list, trashIndex) => {
  let count = -1;
  for (let i = 0; i < list.length; i++) {
    if (list[i].deletedAt) {
      count++;
      if (count === trashIndex) return i;
    }
  }
  return -1;
};

// Strips trashed people from the public response
const sanitizeAbout = (about) => {
  const obj = about.toObject();
  for (const key of ALL_GROUP_KEYS.map(getAnyGroupKey)) {
    obj[key] = (obj[key] || []).filter((p) => !p.deletedAt);
  }
  return obj;
};

const parseParagraphs = (paragraphs) => {
  if (!paragraphs) return [];
  return Array.isArray(paragraphs) ? paragraphs : JSON.parse(paragraphs);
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

// Seed default About data if empty
const seedDefaultAbout = async () => {
  let about = await About.findOne();
  if (!about) {
    about = await About.create({
      companyFounder: defaultCompanyFounder,
      ...defaultTeam,
    });
  }
  return about;
};

// Get about data (public)
router.get("/", async (req, res) => {
  try {
    const about = await seedDefaultAbout();
    await purgeExpiredTrash(about);
    res.json(sanitizeAbout(about));
  } catch (err) {
    res.status(500).json({ message: "Server error fetching about content." });
  }
});

// Update Company Section (HomeAbout.tsx info)
router.put(
  "/company",
  authenticateToken,
  mediaUpload,
  async (req, res) => {
    try {
      const about = await seedDefaultAbout();
      const { name, role, bullet, paragraphs } = req.body;

      if (name) about.companyFounder.name = name;
      if (role) about.companyFounder.role = role;
      if (bullet) about.companyFounder.bullet = bullet;

      if (paragraphs) {
        about.companyFounder.paragraphs = Array.isArray(paragraphs)
          ? paragraphs
          : JSON.parse(paragraphs);
      }

      const imageFile = getMediaFile(req, "image");
      if (imageFile) {
        const uploadRes = await uploadToCloudinary(imageFile.buffer, "about");
        about.companyFounder.image = uploadRes.secure_url;
      } else if (req.body.imageUrl !== undefined) {
        about.companyFounder.image = req.body.imageUrl;
      }

      const videoFile = getMediaFile(req, "video");
      if (videoFile) {
        const uploadRes = await uploadVideoToCloudinary(videoFile.buffer, "about");
        about.companyFounder.video = uploadRes.secure_url;
      } else if (req.body.videoUrl !== undefined) {
        about.companyFounder.video = req.body.videoUrl;
      }

      await about.save();
      res.json({ message: "Company section updated.", companyFounder: about.companyFounder });
    } catch (err) {
      console.error("Update company about error:", err);
      res.status(500).json({ message: "Server error updating company section." });
    }
  }
);

// Update About.tsx members
router.put(
  "/members",
  authenticateToken,
  async (req, res) => {
    try {
      const about = await seedDefaultAbout();
      const { members } = req.body;
      if (members && Array.isArray(members)) {
        about.members = members;
        await about.save();
      }
      res.json({ message: "About members updated.", members: about.members });
    } catch (err) {
      console.error("Update members error:", err);
      res.status(500).json({ message: "Server error updating members." });
    }
  }
);

// Add single member with image upload
router.post(
  "/members/add",
  authenticateToken,
  mediaUpload,
  async (req, res) => {
    try {
      const about = await seedDefaultAbout();
      const { name, badge, sectionBadge, paragraphs, imageLeft } = req.body;

      let imageUrl = req.body.imageUrl || "";
      const imageFile = getMediaFile(req, "image");
      if (imageFile) {
        const uploadRes = await uploadToCloudinary(imageFile.buffer, "team_members");
        imageUrl = uploadRes.secure_url;
      }

      let videoUrl = req.body.videoUrl || "";
      const videoFile = getMediaFile(req, "video");
      if (videoFile) {
        const uploadRes = await uploadVideoToCloudinary(videoFile.buffer, "team_members");
        videoUrl = uploadRes.secure_url;
      }

      const parsedParagraphs = paragraphs
        ? Array.isArray(paragraphs)
          ? paragraphs
          : JSON.parse(paragraphs)
        : [];

      about.members.push({
        name,
        badge: badge || "Partner",
        sectionBadge: sectionBadge || "",
        image: imageUrl,
        video: videoUrl,
        paragraphs: parsedParagraphs,
        imageLeft: Boolean(imageLeft),
      });

      await about.save();
      res.status(201).json(about.members);
    } catch (err) {
      console.error("Add member error:", err);
      res.status(500).json({ message: "Server error adding member." });
    }
  }
);

// Update single member by index or id
router.put(
  "/members/:index",
  authenticateToken,
  mediaUpload,
  async (req, res) => {
    try {
      const about = await seedDefaultAbout();
      const visibleIndex = parseInt(req.params.index, 10);
      const index = isNaN(visibleIndex)
        ? -1
        : resolveVisibleIndex(about.members, visibleIndex);
      if (index === -1) {
        return res.status(404).json({ message: "Member index not found." });
      }

      const { name, badge, sectionBadge, paragraphs, imageLeft } = req.body;

      if (name) about.members[index].name = name;
      if (badge !== undefined) about.members[index].badge = badge;
      if (sectionBadge !== undefined) about.members[index].sectionBadge = sectionBadge;
      if (imageLeft !== undefined) about.members[index].imageLeft = Boolean(imageLeft);

      if (paragraphs) {
        about.members[index].paragraphs = Array.isArray(paragraphs)
          ? paragraphs
          : JSON.parse(paragraphs);
      }

      const imageFile = getMediaFile(req, "image");
      if (imageFile) {
        const uploadRes = await uploadToCloudinary(imageFile.buffer, "team_members");
        about.members[index].image = uploadRes.secure_url;
      } else if (req.body.imageUrl !== undefined) {
        about.members[index].image = req.body.imageUrl;
      }

      const videoFile = getMediaFile(req, "video");
      if (videoFile) {
        const uploadRes = await uploadVideoToCloudinary(videoFile.buffer, "team_members");
        about.members[index].video = uploadRes.secure_url;
      } else if (req.body.videoUrl !== undefined) {
        about.members[index].video = req.body.videoUrl;
      }

      await about.save();
      res.json({ message: "Member updated.", member: about.members[index] });
    } catch (err) {
      console.error("Update member error:", err);
      res.status(500).json({ message: "Server error updating member." });
    }
  }
);

// Move member to trash (soft delete) by index
router.delete("/members/:index", authenticateToken, async (req, res) => {
  try {
    const about = await seedDefaultAbout();
    const visibleIndex = parseInt(req.params.index, 10);
    const index = isNaN(visibleIndex)
      ? -1
      : resolveVisibleIndex(about.members, visibleIndex);
    if (index === -1) {
      return res.status(404).json({ message: "Member index not found." });
    }

    about.members[index].deletedAt = new Date();
    await about.save();
    res.json({
      message: "Member moved to trash. It can be restored within 30 days.",
      members: sanitizeAbout(about).members,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error deleting member." });
  }
});

// Add person to a slider team group
router.post(
  "/team/:group",
  authenticateToken,
  mediaUpload,
  async (req, res) => {
    try {
      const key = getGroupKey(req.params.group);
      if (!key) {
        return res.status(404).json({ message: "Team group not found." });
      }

      const about = await seedDefaultAbout();
      const { name, sectionBadge, paragraphs } = req.body;
      if (!name || !name.trim()) {
        return res.status(400).json({ message: "Name is required." });
      }

      let imageUrl = req.body.imageUrl || "";
      const imageFile = getMediaFile(req, "image");
      if (imageFile) {
        const uploadRes = await uploadToCloudinary(imageFile.buffer, "team_members");
        imageUrl = uploadRes.secure_url;
      }

      let videoUrl = req.body.videoUrl || "";
      const videoFile = getMediaFile(req, "video");
      if (videoFile) {
        const uploadRes = await uploadVideoToCloudinary(videoFile.buffer, "team_members");
        videoUrl = uploadRes.secure_url;
      }

      about[key].push({
        name: name.trim(),
        sectionBadge: sectionBadge || "",
        image: imageUrl,
        video: videoUrl,
        paragraphs: parseParagraphs(paragraphs),
      });

      await about.save();
      res.status(201).json(about[key]);
    } catch (err) {
      console.error("Add team person error:", err);
      res.status(500).json({ message: "Server error adding team member." });
    }
  }
);

// Update person in a slider team group by index
router.put(
  "/team/:group/:index",
  authenticateToken,
  mediaUpload,
  async (req, res) => {
    try {
      const key = getGroupKey(req.params.group);
      if (!key) {
        return res.status(404).json({ message: "Team group not found." });
      }

      const about = await seedDefaultAbout();
      const visibleIndex = parseInt(req.params.index, 10);
      const index = isNaN(visibleIndex)
        ? -1
        : resolveVisibleIndex(about[key], visibleIndex);
      if (index === -1) {
        return res.status(404).json({ message: "Team member index not found." });
      }

      const { name, sectionBadge, paragraphs } = req.body;

      if (name) about[key][index].name = name;
      if (sectionBadge !== undefined) about[key][index].sectionBadge = sectionBadge;
      if (paragraphs !== undefined) {
        about[key][index].paragraphs = parseParagraphs(paragraphs);
      }

      const imageFile = getMediaFile(req, "image");
      if (imageFile) {
        const uploadRes = await uploadToCloudinary(imageFile.buffer, "team_members");
        about[key][index].image = uploadRes.secure_url;
      } else if (req.body.imageUrl !== undefined) {
        about[key][index].image = req.body.imageUrl;
      }

      const videoFile = getMediaFile(req, "video");
      if (videoFile) {
        const uploadRes = await uploadVideoToCloudinary(videoFile.buffer, "team_members");
        about[key][index].video = uploadRes.secure_url;
      } else if (req.body.videoUrl !== undefined) {
        about[key][index].video = req.body.videoUrl;
      }

      await about.save();
      res.json({ message: "Team member updated.", member: about[key][index] });
    } catch (err) {
      console.error("Update team person error:", err);
      res.status(500).json({ message: "Server error updating team member." });
    }
  }
);

// Move person from a slider team group to trash (soft delete) by index
router.delete("/team/:group/:index", authenticateToken, async (req, res) => {
  try {
    const key = getGroupKey(req.params.group);
    if (!key) {
      return res.status(404).json({ message: "Team group not found." });
    }

    const about = await seedDefaultAbout();
    const visibleIndex = parseInt(req.params.index, 10);
    const index = isNaN(visibleIndex)
      ? -1
      : resolveVisibleIndex(about[key], visibleIndex);
    if (index === -1) {
      return res.status(404).json({ message: "Team member index not found." });
    }

    about[key][index].deletedAt = new Date();
    await about.save();
    res.json({
      message: "Team member moved to trash. It can be restored within 30 days.",
      members: sanitizeAbout(about)[key],
    });
  } catch (err) {
    console.error("Delete team person error:", err);
    res.status(500).json({ message: "Server error deleting team member." });
  }
});

// Reorder members (Admin / Moderator) — order is the new sequence of old indexes
router.post("/members/reorder", authenticateToken, async (req, res) => {
  try {
    const about = await seedDefaultAbout();
    const { order } = req.body;
    const toPlain = (p) => (p.toObject ? p.toObject() : p);
    const visible = about.members.filter((m) => !m.deletedAt);
    const hidden = about.members.filter((m) => m.deletedAt);
    if (!isPermutation(order, visible.length)) {
      return res.status(400).json({ message: "Invalid order list." });
    }

    about.members = [
      ...order.map((i) => toPlain(visible[i])),
      ...hidden.map(toPlain),
    ];
    await about.save();
    res.json({
      message: "Members reordered successfully.",
      members: sanitizeAbout(about).members,
    });
  } catch (err) {
    console.error("Reorder members error:", err);
    res.status(500).json({ message: "Server error reordering members." });
  }
});

// Reorder people in a slider team group (Admin / Moderator)
router.post("/team/:group/reorder", authenticateToken, async (req, res) => {
  try {
    const key = getGroupKey(req.params.group);
    if (!key) {
      return res.status(404).json({ message: "Team group not found." });
    }

    const about = await seedDefaultAbout();
    const { order } = req.body;
    const toPlain = (p) => (p.toObject ? p.toObject() : p);
    const visible = about[key].filter((p) => !p.deletedAt);
    const hidden = about[key].filter((p) => p.deletedAt);
    if (!isPermutation(order, visible.length)) {
      return res.status(400).json({ message: "Invalid order list." });
    }

    about[key] = [
      ...order.map((i) => toPlain(visible[i])),
      ...hidden.map(toPlain),
    ];
    await about.save();
    res.json({
      message: "Team group reordered successfully.",
      members: sanitizeAbout(about)[key],
    });
  } catch (err) {
    console.error("Reorder team group error:", err);
    res.status(500).json({ message: "Server error reordering team group." });
  }
});

// Get trashed people from all Team & Partners groups (Admin / Moderator)
router.get("/trash", authenticateToken, async (req, res) => {
  try {
    const about = await seedDefaultAbout();
    await purgeExpiredTrash(about);

    const items = [];
    for (const group of ALL_GROUP_KEYS) {
      const key = getAnyGroupKey(group);
      let trashIndex = -1;
      for (const person of about[key]) {
        if (person.deletedAt) {
          trashIndex++;
          items.push({
            group,
            index: trashIndex,
            name: person.name,
            badge: person.badge || "",
            sectionBadge: person.sectionBadge || "",
            image: person.image || "",
            video: person.video || "",
            deletedAt: person.deletedAt,
          });
        }
      }
    }

    items.sort((a, b) => new Date(b.deletedAt) - new Date(a.deletedAt));
    res.json(items);
  } catch (err) {
    console.error("Fetch trash error:", err);
    res.status(500).json({ message: "Server error fetching trash." });
  }
});

// Restore a person from trash
router.post("/trash/:group/:index/restore", authenticateToken, async (req, res) => {
  try {
    const key = getAnyGroupKey(req.params.group);
    if (!key) {
      return res.status(404).json({ message: "Team group not found." });
    }

    const about = await seedDefaultAbout();
    const trashIndex = parseInt(req.params.index, 10);
    const index = isNaN(trashIndex)
      ? -1
      : resolveDeletedIndex(about[key], trashIndex);
    if (index === -1) {
      return res.status(404).json({ message: "Trashed person not found." });
    }

    about[key][index].deletedAt = null;
    await about.save();
    res.json({ message: "Person restored successfully." });
  } catch (err) {
    console.error("Restore person error:", err);
    res.status(500).json({ message: "Server error restoring person." });
  }
});

// Permanently delete a person from trash
router.delete("/trash/:group/:index", authenticateToken, async (req, res) => {
  try {
    const key = getAnyGroupKey(req.params.group);
    if (!key) {
      return res.status(404).json({ message: "Team group not found." });
    }

    const about = await seedDefaultAbout();
    const trashIndex = parseInt(req.params.index, 10);
    const index = isNaN(trashIndex)
      ? -1
      : resolveDeletedIndex(about[key], trashIndex);
    if (index === -1) {
      return res.status(404).json({ message: "Trashed person not found." });
    }

    about[key].splice(index, 1);
    await about.save();
    res.json({ message: "Person permanently deleted." });
  } catch (err) {
    console.error("Permanently delete person error:", err);
    res.status(500).json({ message: "Server error deleting person." });
  }
});

export default router;
