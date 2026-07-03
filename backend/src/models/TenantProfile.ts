import { Schema, model, type InferSchemaType } from "mongoose";

export const roomTypes = ["private-room", "shared-room", "studio", "entire-flat"] as const;

const tenantProfileSchema = new Schema(
  {
    tenant: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
    bio: { type: String, trim: true, maxlength: 600, default: "" },
    budgetMin: { type: Number, required: true, min: 0 },
    budgetMax: { type: Number, required: true, min: 0 },
    preferredLocations: [{ type: String, trim: true, maxlength: 100 }],
    moveInDate: { type: Date, required: true },
    preferredRoomTypes: [{ type: String, enum: roomTypes }],
    occupation: { type: String, trim: true, maxlength: 100, default: "" },
    age: { type: Number, min: 18, max: 100, default: null },
    lifestyle: {
      smoking: { type: String, enum: ["never", "occasionally", "regularly"], default: "never" },
      drinking: { type: String, enum: ["never", "occasionally", "regularly"], default: "never" },
      diet: { type: String, enum: ["vegetarian", "non-vegetarian", "vegan", "any"], default: "any" },
      sleepSchedule: { type: String, enum: ["early", "flexible", "late"], default: "flexible" },
      cleanliness: { type: Number, min: 1, max: 5, default: 3 },
      pets: { type: Boolean, default: false }
    }
  },
  { timestamps: true, versionKey: false }
);

tenantProfileSchema.path("budgetMax").validate(function (value: number) {
  return value >= (this as unknown as { budgetMin: number }).budgetMin;
}, "Maximum budget must be greater than or equal to minimum budget");

export type ITenantProfile = InferSchemaType<typeof tenantProfileSchema>;
export const TenantProfile = model("TenantProfile", tenantProfileSchema);
