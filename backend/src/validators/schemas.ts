import { z } from "zod";
import { listingStatuses } from "../models/Listing";
import { roomTypes } from "../models/TenantProfile";

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid identifier");
const password = z.string().min(8).max(128).regex(/[a-z]/).regex(/[A-Z]/).regex(/\d/);
const lifestyle = z.object({
  smoking: z.enum(["never", "occasionally", "regularly"]).default("never"),
  drinking: z.enum(["never", "occasionally", "regularly"]).default("never"),
  diet: z.enum(["vegetarian", "non-vegetarian", "vegan", "any"]).default("any"),
  sleepSchedule: z.enum(["early", "flexible", "late"]).default("flexible"),
  cleanliness: z.coerce.number().int().min(1).max(5).default(3),
  pets: z.boolean().default(false)
});

export const idParams = z.object({ body: z.any().optional(), query: z.any().optional(), params: z.object({ id: objectId }) });
export const listingIdParams = z.object({ body: z.any().optional(), query: z.any().optional(), params: z.object({ listingId: objectId }) });
export const requestIdParams = z.object({ body: z.any().optional(), query: z.any().optional(), params: z.object({ requestId: objectId }) });

export const registerSchema = z.object({
  body: z.object({ name: z.string().trim().min(2).max(80), email: z.email(), password, role: z.enum(["tenant", "owner"]) }),
  params: z.any().optional(), query: z.any().optional()
});
export const loginSchema = z.object({
  body: z.object({ email: z.email(), password: z.string().min(1).max(128) }),
  params: z.any().optional(), query: z.any().optional()
});
export const refreshSchema = z.object({
  body: z.object({ refreshToken: z.string().min(32) }), params: z.any().optional(), query: z.any().optional()
});

const profileBody = z.object({
  bio: z.string().trim().max(600).default(""),
  budgetMin: z.coerce.number().min(0),
  budgetMax: z.coerce.number().min(0),
  preferredLocations: z.array(z.string().trim().min(2).max(100)).min(1).max(10),
  moveInDate: z.coerce.date(),
  preferredRoomTypes: z.array(z.enum(roomTypes)).min(1),
  occupation: z.string().trim().max(100).default(""),
  age: z.coerce.number().int().min(18).max(100).nullable().default(null),
  lifestyle
}).refine((value) => value.budgetMax >= value.budgetMin, { message: "Maximum budget must not be below minimum budget", path: ["budgetMax"] });
export const profileSchema = z.object({ body: profileBody, params: z.any().optional(), query: z.any().optional() });

const listingBody = z.object({
  title: z.string().trim().min(5).max(120),
  description: z.string().trim().min(30).max(3000),
  location: z.object({
    address: z.string().trim().min(3).max(200), area: z.string().trim().min(2).max(100),
    city: z.string().trim().min(2).max(100), state: z.string().trim().min(2).max(100),
    postalCode: z.string().trim().max(12).default(""),
    coordinates: z.object({ lat: z.number().min(-90).max(90).nullable().default(null), lng: z.number().min(-180).max(180).nullable().default(null) }).default({ lat: null, lng: null })
  }),
  rent: z.coerce.number().min(0), deposit: z.coerce.number().min(0).default(0),
  roomType: z.enum(roomTypes), furnishing: z.enum(["unfurnished", "semi-furnished", "furnished"]),
  amenities: z.array(z.string().trim().max(60)).max(30).default([]),
  houseRules: z.array(z.string().trim().max(150)).max(20).default([]),
  availableFrom: z.coerce.date(), capacity: z.coerce.number().int().min(1).max(20).default(1),
  status: z.enum(listingStatuses).default("active")
});
export const createListingSchema = z.object({ body: listingBody, params: z.any().optional(), query: z.any().optional() });
export const updateListingSchema = z.object({
  body: listingBody.partial().extend({ removeImages: z.array(z.string().trim()).max(8).optional() }),
  params: z.object({ id: objectId }),
  query: z.any().optional()
});

export const listListingsSchema = z.object({
  body: z.any().optional(), params: z.any().optional(),
  query: z.object({
    q: z.string().trim().max(100).optional(), city: z.string().trim().max(100).optional(),
    roomType: z.enum(roomTypes).optional(), minRent: z.coerce.number().min(0).optional(),
    maxRent: z.coerce.number().min(0).optional(), furnishing: z.enum(["unfurnished", "semi-furnished", "furnished"]).optional(),
    page: z.coerce.number().int().positive().default(1), limit: z.coerce.number().int().min(1).max(50).default(12),
    sort: z.enum(["newest", "rent-asc", "rent-desc"]).default("newest")
  })
});
export const createRequestSchema = z.object({
  body: z.object({ listingId: objectId, message: z.string().trim().max(500).default("") }),
  params: z.any().optional(), query: z.any().optional()
});
export const statusSchema = z.object({
  body: z.object({ status: z.enum(["accepted", "rejected"]) }), params: z.object({ id: objectId }), query: z.any().optional()
});
export const adminUserStatusSchema = z.object({
  body: z.object({ isActive: z.boolean() }), params: z.object({ id: objectId }), query: z.any().optional()
});
export const adminListingStatusSchema = z.object({
  body: z.object({ status: z.enum(listingStatuses) }), params: z.object({ id: objectId }), query: z.any().optional()
});
