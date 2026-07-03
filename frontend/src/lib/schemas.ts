import { z } from "zod";

const password = z.string().min(8).max(128).regex(/[a-z]/, "Include a lowercase letter").regex(/[A-Z]/, "Include an uppercase letter").regex(/\d/, "Include a number");

export const loginSchema = z.object({
  email: z.email("Enter a valid email"),
  password: z.string().min(1, "Password is required")
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.email("Enter a valid email"),
  password,
  role: z.enum(["tenant", "owner"])
});

export const profileSchema = z.object({
  bio: z.string().trim().max(600),
  budgetMin: z.coerce.number().min(0, "Minimum budget is required"),
  budgetMax: z.coerce.number().min(0, "Maximum budget is required"),
  preferredLocations: z.string().min(1, "Add at least one preferred location"),
  moveInDate: z.string().min(1, "Move-in date is required"),
  preferredRoomTypes: z.enum(["private-room", "shared-room", "studio", "entire-flat"]),
  occupation: z.string().trim().max(100),
  age: z.union([z.coerce.number().int().min(18).max(100), z.literal("")]).optional(),
  smoking: z.enum(["never", "occasionally", "regularly"]),
  drinking: z.enum(["never", "occasionally", "regularly"]),
  diet: z.enum(["vegetarian", "non-vegetarian", "vegan", "any"]),
  sleepSchedule: z.enum(["early", "flexible", "late"]),
  cleanliness: z.coerce.number().int().min(1).max(5),
  pets: z.coerce.boolean()
}).refine((value) => value.budgetMax >= value.budgetMin, { message: "Maximum budget must be at least minimum budget", path: ["budgetMax"] });

export const listingSchema = z.object({
  title: z.string().trim().min(5, "Title must be at least 5 characters").max(120),
  description: z.string().trim().min(30, "Description must be at least 30 characters").max(3000),
  address: z.string().trim().min(3),
  area: z.string().trim().min(2),
  city: z.string().trim().min(2),
  state: z.string().trim().min(2),
  postalCode: z.string().trim().max(12),
  rent: z.coerce.number().min(0),
  deposit: z.coerce.number().min(0),
  roomType: z.enum(["private-room", "shared-room", "studio", "entire-flat"]),
  furnishing: z.enum(["unfurnished", "semi-furnished", "furnished"]),
  amenities: z.string(),
  houseRules: z.string(),
  availableFrom: z.string().min(1, "Availability date is required"),
  capacity: z.coerce.number().int().min(1).max(20)
});

export const interestSchema = z.object({
  message: z.string().trim().max(500)
});

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
export type ProfileValues = z.infer<typeof profileSchema>;
export type ListingValues = z.infer<typeof listingSchema>;
export type InterestValues = z.infer<typeof interestSchema>;
