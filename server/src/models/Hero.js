import mongoose from "mongoose";

const HeroSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      default: "Premier Corporate, Tax & Legal Advisory in Bangladesh",
    },
    subtitle: {
      type: String,
      default:
        "Trusted tax assessment, VAT compliance, corporate law, and RJSC advisory for leading multinationals and enterprises.",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Hero", HeroSchema);
