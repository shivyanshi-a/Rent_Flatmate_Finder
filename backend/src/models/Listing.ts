import { Schema, model, type InferSchemaType } from "mongoose";
import { roomTypes } from "./TenantProfile";

export const listingStatuses = ["draft", "active", "paused", "rented", "rejected"] as const;

const listingSchema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true, minlength: 5, maxlength: 120 },
    description: { type: String, required: true, trim: true, minlength: 30, maxlength: 3000 },
    location: {
      address: { type: String, required: true, trim: true, maxlength: 200 },
      area: { type: String, required: true, trim: true, maxlength: 100 },
      city: { type: String, required: true, trim: true, maxlength: 100 },
      state: { type: String, required: true, trim: true, maxlength: 100 },
      postalCode: { type: String, trim: true, maxlength: 12, default: "" },
      coordinates: {
        lat: { type: Number, min: -90, max: 90, default: null },
        lng: { type: Number, min: -180, max: 180, default: null }
      }
    },
    rent: { type: Number, required: true, min: 0, index: true },
    deposit: { type: Number, required: true, min: 0, default: 0 },
    roomType: { type: String, enum: roomTypes, required: true, index: true },
    furnishing: { type: String, enum: ["unfurnished", "semi-furnished", "furnished"], required: true },
    amenities: [{ type: String, trim: true, maxlength: 60 }],
    houseRules: [{ type: String, trim: true, maxlength: 150 }],
    availableFrom: { type: Date, required: true, index: true },
    images: [{ type: String }],
    capacity: { type: Number, required: true, min: 1, max: 20, default: 1 },
    status: { type: String, enum: listingStatuses, default: "active", index: true },
    views: { type: Number, default: 0, min: 0 }
  },
  { timestamps: true, versionKey: false }
);

listingSchema.index({ title: "text", description: "text", "location.area": "text", "location.city": "text" });
listingSchema.index({ status: 1, "location.city": 1, rent: 1, availableFrom: 1 });

export type IListing = InferSchemaType<typeof listingSchema>;
export const Listing = model("Listing", listingSchema);
