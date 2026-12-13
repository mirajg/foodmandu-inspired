import mongoose from "mongoose";
import { env } from "../config/env.js";

const connectDB = async () => {
  await mongoose.connect(env.MONGODB_URI);
  console.log("Connected to MongoDB.");
};

export { connectDB };
