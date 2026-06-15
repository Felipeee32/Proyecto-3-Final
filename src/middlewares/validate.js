import { HttpError } from "../utils/httpError.js";

export function requireFields(body, fields) {
  const missing = fields.filter((field) => body[field] === undefined || body[field] === null || body[field] === "");
  if (missing.length) {
    throw new HttpError(400, `Campos requeridos: ${missing.join(", ")}`, "VALIDATION_REQUIRED");
  }
}

export function requireEmail(email, field = "email") {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || ""))) {
    throw new HttpError(422, `${field} debe tener formato de correo`, "VALIDATION_EMAIL");
  }
}
