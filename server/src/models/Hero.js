import mongoose from "mongoose";

const HeroSchema = new mongoose.Schema(
  {
    badge: {
      type: String,
      default: "Since 2001",
    },
    title: {
      type: String,
      default: "Trusted Tax, VAT & Corporate Advisory for Businesses in Bangladesh",
    },
    subtitle: {
      type: String,
      default:
        "Tax, VAT, RJSC and BIDA services for multinationals, foreign-owned companies and local businesses since 2001.",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Hero", HeroSchema);
