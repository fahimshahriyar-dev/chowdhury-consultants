import mongoose from "mongoose";

const AppointmentSchema = new mongoose.Schema(
  {
    contactType: { type: String, enum: ["email", "phone"], default: "email" },
    contactValue: { type: String, default: "" }, // email or phone (optional)
    name: { type: String, default: "" }, // visitor name from public booking form
    service: { type: String, default: "" }, // requested service from public booking form
    date: { type: String, required: true },
    time: { type: String, required: true },
    completed: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// TTL index to automatically remove appointments after 30 days of deletion:
// 30 days = 30 * 24 * 60 * 60 seconds = 2592000 seconds
AppointmentSchema.index({ deletedAt: 1 }, { expireAfterSeconds: 2592000 });

export default mongoose.model("Appointment", AppointmentSchema);
