import { Schema, model, type InferSchemaType } from "mongoose";

const notificationSchema = new Schema(
  {
    recipient: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: {
      type: String,
      enum: ["request-received", "request-accepted", "request-rejected", "new-message", "listing-status", "system"],
      required: true
    },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    body: { type: String, required: true, trim: true, maxlength: 500 },
    link: { type: String, default: "" },
    isRead: { type: Boolean, default: false, index: true }
  },
  { timestamps: true, versionKey: false }
);

notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });

export type INotification = InferSchemaType<typeof notificationSchema>;
export const Notification = model("Notification", notificationSchema);
