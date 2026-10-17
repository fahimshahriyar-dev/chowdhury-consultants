import mongoose from "mongoose";

const ClientCategorySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, unique: true },
    companies: [{ type: String }],
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("ClientCategory", ClientCategorySchema);
