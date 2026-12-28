import mongoose from "mongoose";

const ContactInfoSchema = new mongoose.Schema(
  {
    emails: [{ type: String }],
    phones: [{ type: String }],
    addresses: [{ type: String }],
    facebookUrl: { type: String, default: "https://facebook.com" },
    whatsappUrl: {
      type: String,
      default:
        "https://api.whatsapp.com/send/?phone=8801711426173&text&type=phone_number&app_absent=0",
    },
    buildingImage: { type: String, default: "" },
    buildingVideo: { type: String, default: "" },
    findUsAddress: {
      type: String,
      default:
        "Eastern Mansion, Room # 3/7 (3rd Floor), 67/9 Pioneer Road, Kakrail, Dhaka-1000",
    },
  },
  { timestamps: true }
);

export default mongoose.model("ContactInfo", ContactInfoSchema);
