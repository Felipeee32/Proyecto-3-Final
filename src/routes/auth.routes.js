import { Router } from "express";
import { forgotPassword, login, me, register, reset } from "../controllers/auth.controller.js";
import { authenticate } from "../middlewares/authenticate.js";

export const authRouter = Router();

authRouter.post("/register", register);
authRouter.post("/login", login);
authRouter.get("/me", authenticate, me);
authRouter.post("/forgot-password", forgotPassword);
authRouter.post("/reset-password", reset);
