import { Schema, model, type InferSchemaType } from "mongoose";

export const userRoles = ["tenant", "owner", "admin"] as const;
export type UserRole = (typeof userRoles)[number];

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: userRoles, required: true },
    avatarUrl: { type: String, default: "" },
    isActive: { type: Boolean, default: true, index: true },
    refreshTokenHash: { type: String, select: false, default: null },
    refreshTokenExpiresAt: { type: Date, select: false, default: null },
    lastLoginAt: { type: Date, default: null }
  },
  { timestamps: true, versionKey: false }
);

userSchema.set("toJSON", {
  transform: (_doc, value) => {
    delete (value as Record<string, unknown>).passwordHash;
    delete (value as Record<string, unknown>).refreshTokenHash;
    return value;
  }
});

export type IUser = InferSchemaType<typeof userSchema>;
export const User = model("User", userSchema);
