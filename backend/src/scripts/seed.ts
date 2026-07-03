import "dotenv/config";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { z } from "zod";
import { connectDatabase } from "../config/database";
import { User } from "../models/User";
import { logger } from "../utils/logger";

const adminSchema = z.object({
  ADMIN_NAME: z.string().trim().min(2).max(80),
  ADMIN_EMAIL: z.email(),
  ADMIN_PASSWORD: z.string().min(12).max(128)
});

async function seedAdmin() {
  const input = adminSchema.parse(process.env);
  await connectDatabase();

  const passwordHash = await bcrypt.hash(input.ADMIN_PASSWORD, 12);
  const admin = await User.findOneAndUpdate(
    { email: input.ADMIN_EMAIL.toLowerCase() },
    {
      $set: {
        name: input.ADMIN_NAME,
        email: input.ADMIN_EMAIL.toLowerCase(),
        passwordHash,
        role: "admin",
        isActive: true,
        refreshTokenHash: null,
        refreshTokenExpiresAt: null
      }
    },
    { upsert: true, new: true, runValidators: true }
  );

  logger.info({ email: admin.email }, "Admin account seeded");
}

seedAdmin()
  .catch((error) => {
    logger.error({ err: error }, "Admin seed failed");
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
