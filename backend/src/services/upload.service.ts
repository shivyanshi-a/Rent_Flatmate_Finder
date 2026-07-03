import fs from "node:fs/promises";
import path from "node:path";
import { v2 as cloudinary } from "cloudinary";
import { cloudinaryConfigured, env } from "../config/env";
import { logger } from "../utils/logger";

const localDirectory = path.resolve(process.cwd(), "uploads");

if (cloudinaryConfigured) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET
  });
}

async function uploadLocal(file: Express.Multer.File): Promise<string> {
  await fs.mkdir(localDirectory, { recursive: true });
  const filename = `${Date.now()}-${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`;
  await fs.writeFile(path.join(localDirectory, filename), file.buffer);
  return `/uploads/${filename}`;
}

async function uploadCloudinary(file: Express.Multer.File): Promise<string> {
  const result = await cloudinary.uploader.upload(
    `data:${file.mimetype};base64,${file.buffer.toString("base64")}`,
    { folder: "nestmate/listings", resource_type: "image" }
  );
  return result.secure_url;
}

export async function uploadImages(files: Express.Multer.File[]): Promise<string[]> {
  if (!files.length) return [];
  const upload = cloudinaryConfigured ? uploadCloudinary : uploadLocal;
  const urls: string[] = [];
  for (const file of files) {
    try {
      urls.push(await upload(file));
    } catch (error) {
      logger.warn({ err: error, filename: file.originalname }, "Image upload failed");
      throw error;
    }
  }
  return urls;
}

export async function deleteImage(url: string): Promise<void> {
  if (cloudinaryConfigured && url.startsWith("http")) {
    const publicId = url.split("/").slice(-2).join("/").replace(/\.[^.]+$/, "");
    await cloudinary.uploader.destroy(publicId).catch(() => undefined);
    return;
  }
  if (url.startsWith("/uploads/")) {
    await fs.unlink(path.resolve(process.cwd(), url.replace(/^\//, ""))).catch(() => undefined);
  }
}
