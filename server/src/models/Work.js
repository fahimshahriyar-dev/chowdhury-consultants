import mongoose from "mongoose";

const WorkSchema = new mongoose.Schema(
  {
    company: { type: String, required: true },
    service: { type: String, required: true }, // work title / service name
    images: [{ type: String }],
    video: { type: String, default: "" }, // Cloudinary video URL (optional)
    order: { type: Number, default: 0 },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model("Work", WorkSchema);
