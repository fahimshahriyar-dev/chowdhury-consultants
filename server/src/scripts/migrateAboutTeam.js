import mongoose from "mongoose";
import dotenv from "dotenv";
import About from "../models/About.js";
import { defaultCompanyFounder, defaultTeam } from "../data/aboutTeamData.js";

dotenv.config();

const MONGO_URI =
  process.env.MONGO_URI ||
  "mongodb+srv://fahimshahriyardev_db_user:tP3fYFm9ajjpVD0D@chowdhury.px7gqv3.mongodb.net/chowdhury_consultants?retryWrites=true&w=majority";

const run = async () => {
  await mongoose.connect(MONGO_URI);
  console.log("MongoDB connected.");

  let about = await About.findOne();
  if (!about) {
    about = new About({ companyFounder: defaultCompanyFounder });
  }

  about.members = defaultTeam.members;
  about.executives = defaultTeam.executives;
  about.managers = defaultTeam.managers;
  about.assistantManagers = defaultTeam.assistantManagers;
  about.supportStaffs = defaultTeam.supportStaffs;

  await about.save();

  console.log("About team replaced successfully:");
  console.log(`  members: ${about.members.length}`);
  console.log(`  executives: ${about.executives.length}`);
  console.log(`  managers: ${about.managers.length}`);
  console.log(`  assistantManagers: ${about.assistantManagers.length}`);
  console.log(`  supportStaffs: ${about.supportStaffs.length}`);

  await mongoose.disconnect();
  console.log("MongoDB disconnected.");
};

run().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
