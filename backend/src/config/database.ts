import mongoose from "mongoose";
import { env } from "./env";
import { logger } from "../utils/logger";

export async function connectDatabase() {
  mongoose.set("strictQuery", true);
  await mongoose.connect(env.MONGODB_URI);
  logger.info({ database: mongoose.connection.name }, "MongoDB connected");
}

export function databaseState() {
  return mongoose.connection.readyState === 1 ? "connected" : "disconnected";
}
