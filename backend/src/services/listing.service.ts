import { Listing } from "../models/Listing";
import { CompatibilityScore } from "../models/CompatibilityScore";
import { InterestRequest } from "../models/InterestRequest";
import { AppError } from "../utils/AppError";
import { deleteImage, uploadImages as persistImages } from "./upload.service";

export async function listListings(query: Record<string, unknown>) {
  const page = Number(query.page ?? 1), limit = Number(query.limit ?? 12);
  const filter: Record<string, unknown> = { status: "active" };
  if (query.q) filter.$text = { $search: query.q };
  if (query.city) filter["location.city"] = new RegExp(`^${String(query.city).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
  if (query.roomType) filter.roomType = query.roomType;
  if (query.furnishing) filter.furnishing = query.furnishing;
  if (query.minRent || query.maxRent) filter.rent = { ...(query.minRent ? { $gte: query.minRent } : {}), ...(query.maxRent ? { $lte: query.maxRent } : {}) };
  const sort: Record<string, 1 | -1> = query.sort === "rent-asc" ? { rent: 1 } : query.sort === "rent-desc" ? { rent: -1 } : { createdAt: -1 };
  const [items, total] = await Promise.all([
    Listing.find(filter).populate("owner", "name avatarUrl").sort(sort).skip((page - 1) * limit).limit(limit).lean(),
    Listing.countDocuments(filter)
  ]);
  return { items, meta: { page, limit, total, pages: Math.ceil(total / limit) } };
}

export async function getListing(id: string, increment = true) {
  const listing = increment
    ? await Listing.findByIdAndUpdate(id, { $inc: { views: 1 } }, { new: true }).populate("owner", "name avatarUrl")
    : await Listing.findById(id).populate("owner", "name avatarUrl");
  if (!listing) throw new AppError(404, "Listing not found", "NOT_FOUND");
  return listing;
}

export async function createListing(owner: string, input: Record<string, unknown>, files: Express.Multer.File[]) {
  const images = await persistImages(files);
  return Listing.create({ ...input, owner, images });
}

export async function updateListing(
  id: string,
  ownerId: string,
  input: Record<string, unknown>,
  isAdmin = false,
  files: Express.Multer.File[] = [],
  removeImages: string[] = []
) {
  const listing = await Listing.findById(id);
  if (!listing) throw new AppError(404, "Listing not found", "NOT_FOUND");
  if (!isAdmin && listing.owner.toString() !== ownerId) throw new AppError(403, "This listing does not belong to you", "FORBIDDEN");

  if (removeImages.length) {
    const toRemove = new Set(removeImages);
    await Promise.all(listing.images.filter((image) => toRemove.has(image)).map((image) => deleteImage(image)));
    listing.images = listing.images.filter((image) => !toRemove.has(image));
  }

  if (files.length) {
    const uploaded = await persistImages(files);
    listing.images = [...listing.images, ...uploaded].slice(0, 8);
  }

  Object.assign(listing, input);
  await listing.save();
  await CompatibilityScore.deleteMany({ listing: listing._id });
  return listing;
}

export async function deleteListing(id: string, userId: string, isAdmin = false) {
  const listing = await Listing.findById(id);
  if (!listing) throw new AppError(404, "Listing not found", "NOT_FOUND");
  if (!isAdmin && listing.owner.toString() !== userId) throw new AppError(403, "This listing does not belong to you", "FORBIDDEN");
  await Promise.all(listing.images.map((image) => deleteImage(image)));
  await Promise.all([listing.deleteOne(), CompatibilityScore.deleteMany({ listing: id }), InterestRequest.deleteMany({ listing: id, status: "pending" })]);
}
