import mongoose from "mongoose";

const TeamPersonSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    sectionBadge: { type: String, default: "" },
    image: { type: String, default: "" },
    video: { type: String, default: "" },
    paragraphs: [{ type: String }],
    deletedAt: { type: Date, default: null },
  },
  { _id: false }
);

const AboutSchema = new mongoose.Schema(
  {
    // 1. Company Section (updates HomeAbout.tsx)
    companyFounder: {
      bullet: { type: String, default: "Our founder" },
      name: { type: String, default: "Md. Wahab Hossain Chowdhury" },
      role: { type: String, default: "Founder & Managing Partner" },
      image: { type: String, default: "" },
      video: { type: String, default: "" },
      paragraphs: [
        {
          type: String,
        },
      ],
    },
    // 2. Members Section (updates About.tsx team / partners list)
    members: [
      {
        badge: { type: String, default: "" },
        name: { type: String, required: true },
        image: { type: String, default: "" },
        video: { type: String, default: "" },
        sectionBadge: { type: String, default: "" },
        paragraphs: [{ type: String }],
        imageLeft: { type: Boolean, default: false },
        deletedAt: { type: Date, default: null },
      },
    ],
    // 3. Slider sections on About.tsx
    executives: [TeamPersonSchema],
    managers: [TeamPersonSchema],
    assistantManagers: [TeamPersonSchema],
    supportStaffs: [TeamPersonSchema],
  },
  { timestamps: true }
);

export default mongoose.model("About", AboutSchema);
