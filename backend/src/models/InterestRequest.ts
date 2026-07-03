import { Schema, model, type InferSchemaType } from "mongoose";

export const requestStatuses = ["pending", "accepted", "rejected", "withdrawn"] as const;

const interestRequestSchema = new Schema(
  {
    tenant: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    listing: { type: Schema.Types.ObjectId, ref: "Listing", required: true, index: true },
    message: { type: String, trim: true, maxlength: 500, default: "" },
    status: { type: String, enum: requestStatuses, default: "pending", index: true },
    decidedAt: { type: Date, default: null }
  },
  { timestamps: true, versionKey: false }
);

interestRequestSchema.index({ tenant: 1, listing: 1 }, { unique: true });
interestRequestSchema.index({ owner: 1, status: 1, createdAt: -1 });

export type IInterestRequest = InferSchemaType<typeof interestRequestSchema>;
export const InterestRequest = model("InterestRequest", interestRequestSchema);
