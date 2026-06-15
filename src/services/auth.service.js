import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { PasswordResetToken, User } from "../models/index.js";
import { HttpError } from "../utils/httpError.js";
import { signToken } from "../utils/jwt.js";

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role
  };
}

export async function registerUser({ name, email, password }) {
  const existing = await User.findOne({ where: { email } });
  if (existing) {
    throw new HttpError(409, "Ya existe un usuario con ese email", "EMAIL_TAKEN");
  }

  if (!password || password.length < 8) {
    throw new HttpError(422, "La password debe tener al menos 8 caracteres", "PASSWORD_WEAK");
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash });

  return { user: publicUser(user), token: signToken(user) };
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ where: { email } });
  const validPassword = user ? await bcrypt.compare(password || "", user.passwordHash) : false;

  if (!user || !validPassword) {
    throw new HttpError(401, "Credenciales invalidas", "INVALID_CREDENTIALS");
  }

  return { user: publicUser(user), token: signToken(user) };
}

export async function createPasswordReset(email) {
  const user = await User.findOne({ where: { email } });
  if (!user) {
    return { delivered: true };
  }

  const token = crypto.randomBytes(24).toString("hex");
  const tokenHash = await bcrypt.hash(token, 10);
  const expiresAt = new Date(Date.now() + 1000 * 60 * 30);

  await PasswordResetToken.create({ userId: user.id, tokenHash, expiresAt });

  return { delivered: true, developmentToken: token };
}

export async function resetPassword({ email, token, password }) {
  if (!password || password.length < 8) {
    throw new HttpError(422, "La nueva password debe tener al menos 8 caracteres", "PASSWORD_WEAK");
  }

  const user = await User.findOne({ where: { email } });
  if (!user) {
    throw new HttpError(404, "Usuario no encontrado", "USER_NOT_FOUND");
  }

  const candidates = await PasswordResetToken.findAll({
    where: { userId: user.id, usedAt: null },
    order: [["createdAt", "DESC"]]
  });

  for (const candidate of candidates) {
    const expired = new Date(candidate.expiresAt).getTime() < Date.now();
    const matches = await bcrypt.compare(token || "", candidate.tokenHash);
    if (!expired && matches) {
      user.passwordHash = await bcrypt.hash(password, 10);
      candidate.usedAt = new Date();
      await user.save();
      await candidate.save();
      return { ok: true };
    }
  }

  throw new HttpError(401, "Token de restablecimiento invalido o expirado", "RESET_TOKEN_INVALID");
}

export function serializeUser(user) {
  return publicUser(user);
}
