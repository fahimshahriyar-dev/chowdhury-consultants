import mongoose from "mongoose";

const ServiceCategorySchema = new mongoose.Schema(
  {
    badge: { type: String, default: "" },
    title: { type: String, required: true },
    shortDesc: { type: String, default: "" },
    services: [{ type: String }],
    executives: [{ type: String }],
    order: { type: Number, default: 0 },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model("ServiceCategory", ServiceCategorySchema);
