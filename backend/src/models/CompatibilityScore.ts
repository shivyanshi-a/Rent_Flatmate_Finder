import { Schema, model, type InferSchemaType } from "mongoose";

const compatibilityScoreSchema = new Schema(
  {
    tenant: { type: Schema.Types.ObjectId, ref: "User", required: true },
    listing: { type: Schema.Types.ObjectId, ref: "Listing", required: true },
    score: { type: Number, required: true, min: 0, max: 100 },
    breakdown: {
      budget: { type: Number, required: true, min: 0, max: 100 },
      location: { type: Number, required: true, min: 0, max: 100 },
      moveIn: { type: Number, required: true, min: 0, max: 100 },
      roomType: { type: Number, required: true, min: 0, max: 100 },
      lifestyle: { type: Number, required: true, min: 0, max: 100 }
    },
    explanation: { type: String, required: true, maxlength: 600 },
    algorithm: { type: String, enum: ["gemini", "rules"], required: true },
    profileUpdatedAt: { type: Date, required: true },
    listingUpdatedAt: { type: Date, required: true }
  },
  { timestamps: true, versionKey: false }
);

compatibilityScoreSchema.index({ tenant: 1, listing: 1 }, { unique: true });
compatibilityScoreSchema.index({ tenant: 1, score: -1 });

export type ICompatibilityScore = InferSchemaType<typeof compatibilityScoreSchema>;
export const CompatibilityScore = model("CompatibilityScore", compatibilityScoreSchema);
