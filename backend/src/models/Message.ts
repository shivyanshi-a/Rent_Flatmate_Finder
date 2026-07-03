import { Schema, model, type InferSchemaType } from "mongoose";

const messageSchema = new Schema(
  {
    request: { type: Schema.Types.ObjectId, ref: "InterestRequest", required: true, index: true },
    sender: { type: Schema.Types.ObjectId, ref: "User", required: true },
    receiver: { type: Schema.Types.ObjectId, ref: "User", required: true },
    content: { type: String, required: true, trim: true, minlength: 1, maxlength: 2000 },
    readAt: { type: Date, default: null }
  },
  { timestamps: true, versionKey: false }
);

messageSchema.index({ request: 1, createdAt: -1 });
messageSchema.index({ receiver: 1, readAt: 1 });

export type IMessage = InferSchemaType<typeof messageSchema>;
export const Message = model("Message", messageSchema);
