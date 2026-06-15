import { createPasswordReset, loginUser, registerUser, resetPassword, serializeUser } from "../services/auth.service.js";
import { requireEmail, requireFields } from "../middlewares/validate.js";

export async function register(req, res, next) {
  try {
    requireFields(req.body, ["name", "email", "password"]);
    requireEmail(req.body.email);
    const result = await registerUser(req.body);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    requireFields(req.body, ["email", "password"]);
    requireEmail(req.body.email);
    const result = await loginUser(req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function me(req, res) {
  res.json({ user: serializeUser(req.user) });
}

export async function forgotPassword(req, res, next) {
  try {
    requireFields(req.body, ["email"]);
    requireEmail(req.body.email);
    const result = await createPasswordReset(req.body.email);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function reset(req, res, next) {
  try {
    requireFields(req.body, ["email", "token", "password"]);
    requireEmail(req.body.email);
    await resetPassword(req.body);
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
}
