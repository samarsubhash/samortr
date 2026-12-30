import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env.js";
import { User, type IUser } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import type {
  LoginInput,
  RegisterInput,
  UpdatePreferencesInput,
} from "../validators/auth.validator.js";

const parsedRounds = Number.parseInt(process.env.BCRYPT_SALT_ROUNDS ?? "", 10);
const SALT_ROUNDS =
  Number.isFinite(parsedRounds) && parsedRounds >= 10 && parsedRounds <= 14
    ? parsedRounds
    : 12;

export function signAuthToken(userId: string): string {
  if (!env.JWT_SECRET) {
    throw new AppError(
      500,
      "SERVER_CONFIG_ERROR",
      "JWT_SECRET is not configured on the server."
    );
  }
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  };
  return jwt.sign({ sub: userId }, env.JWT_SECRET, options);
}

export async function registerUser(input: RegisterInput): Promise<IUser> {
  const existing = await User.findOne({ email: input.email }).lean();
  if (existing) {
    throw new AppError(
      409,
      "EMAIL_ALREADY_EXISTS",
      "An account with this email already exists."
    );
  }

  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
  const user = await User.create({
    name: input.name,
    email: input.email,
    passwordHash,
  });

  return user;
}

export async function loginUser(input: LoginInput): Promise<IUser> {
  const user = await User.findOne({ email: input.email }).select("+passwordHash");
  if (!user) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password.");
  }

  const matches = await bcrypt.compare(input.password, user.passwordHash);
  if (!matches) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password.");
  }

  return user;
}

export async function getCurrentUser(userId: string): Promise<IUser> {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError(404, "USER_NOT_FOUND", "User account no longer exists.");
  }
  return user;
}

export async function updateUserPreferences(
  userId: string,
  input: UpdatePreferencesInput
): Promise<IUser> {
  const updateFields: Record<string, unknown> = {};
  if (input.theme !== undefined) updateFields["preferences.theme"] = input.theme;
  if (input.sidebarCollapsed !== undefined) {
    updateFields["preferences.sidebarCollapsed"] = input.sidebarCollapsed;
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: updateFields },
    { new: true, runValidators: true }
  );

  if (!user) {
    throw new AppError(404, "USER_NOT_FOUND", "User account no longer exists.");
  }
  return user;
}
