import { User } from "../models/index.js";
import { verifyToken } from "../utils/jwt.js";
import { HttpError } from "../utils/httpError.js";

export async function authenticate(req, _res, next) {
  try {
    const header = req.headers.authorization || "";
    const [scheme, token] = header.split(" ");

    if (scheme !== "Bearer" || !token) {
      throw new HttpError(401, "Token JWT requerido", "AUTH_REQUIRED");
    }

    const payload = verifyToken(token);
    const user = await User.findByPk(payload.id);

    if (!user) {
      throw new HttpError(401, "Usuario no existe o fue deshabilitado", "AUTH_INVALID");
    }

    req.user = user;
    next();
  } catch (error) {
    next(error.status ? error : new HttpError(401, "Token JWT invalido o expirado", "AUTH_INVALID"));
  }
}
