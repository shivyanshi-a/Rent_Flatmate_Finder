import multer from "multer";
import { AppError } from "../utils/AppError";

export const uploadImages = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 8 },
  fileFilter: (_req, file, done) => {
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (allowed.includes(file.mimetype)) done(null, true);
    else done(new AppError(422, "Only JPEG, PNG, and WebP images are allowed", "INVALID_IMAGE"));
  }
});
