import bcrypt from "bcrypt";
import { User, type UserRole } from "../models/User";
import { AppError } from "../utils/AppError";
import { createRefreshToken, hashToken, signAccessToken } from "../utils/tokens";
import { env } from "../config/env";

function refreshExpiry() {
  return new Date(Date.now() + env.REFRESH_TOKEN_DAYS * 86_400_000);
}

function session(user: { id: string; role: UserRole }, refreshToken: string) {
  return {
    accessToken: signAccessToken(user.id, user.role),
    refreshToken,
    expiresIn: env.JWT_ACCESS_TTL
  };
}

async function assignRefreshToken(
  user: { refreshTokenHash?: string | null; refreshTokenExpiresAt?: Date | null; save: () => Promise<unknown> },
  refreshToken: string
) {
  user.refreshTokenHash = hashToken(refreshToken);
  user.refreshTokenExpiresAt = refreshExpiry();
  await user.save();
}

export async function register(input: { name: string; email: string; password: string; role: "tenant" | "owner" }) {
  if (await User.exists({ email: input.email.toLowerCase() })) throw new AppError(409, "Email is already registered", "EMAIL_EXISTS");
  const refreshToken = createRefreshToken();
  const user = await User.create({
    name: input.name,
    email: input.email,
    role: input.role,
    passwordHash: await bcrypt.hash(input.password, 12),
    refreshTokenHash: hashToken(refreshToken),
    refreshTokenExpiresAt: refreshExpiry(),
    lastLoginAt: new Date()
  });
  return { user, ...session({ id: user.id, role: user.role }, refreshToken) };
}

export async function login(input: { email: string; password: string }) {
  const user = await User.findOne({ email: input.email.toLowerCase() }).select("+passwordHash +refreshTokenHash +refreshTokenExpiresAt");
  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) throw new AppError(401, "Invalid email or password", "INVALID_CREDENTIALS");
  if (!user.isActive) throw new AppError(403, "Account is disabled", "ACCOUNT_DISABLED");
  const refreshToken = createRefreshToken();
  await assignRefreshToken(user, refreshToken);
  user.lastLoginAt = new Date();
  await user.save();
  return { user, ...session({ id: user.id, role: user.role }, refreshToken) };
}

export async function refresh(rawToken: string) {
  const user = await User.findOne({ refreshTokenHash: hashToken(rawToken), isActive: true }).select("+refreshTokenHash +refreshTokenExpiresAt");
  if (!user) throw new AppError(401, "Refresh token is invalid", "INVALID_REFRESH_TOKEN");
  if (!user.refreshTokenExpiresAt || user.refreshTokenExpiresAt.getTime() < Date.now()) {
    user.refreshTokenHash = null;
    user.refreshTokenExpiresAt = null;
    await user.save();
    throw new AppError(401, "Refresh token has expired", "REFRESH_TOKEN_EXPIRED");
  }
  const nextToken = createRefreshToken();
  await assignRefreshToken(user, nextToken);
  return { ...session({ id: user.id, role: user.role }, nextToken), user };
}

export async function logout(rawToken: string) {
  await User.updateOne({ refreshTokenHash: hashToken(rawToken) }, { $set: { refreshTokenHash: null, refreshTokenExpiresAt: null } });
}
