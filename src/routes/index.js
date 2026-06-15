import { Router } from "express";
import { authenticate } from "../middlewares/authenticate.js";
import { authRouter } from "./auth.routes.js";
import { reservationRouter } from "./reservation.routes.js";
import { roomRouter } from "./room.routes.js";
import { reportRouter } from "./report.routes.js";

export const apiRouter = Router();

apiRouter.get("/health", (_req, res) => res.json({ ok: true, service: "reserva-hotel" }));
apiRouter.use("/auth", authRouter);
apiRouter.use(authenticate);
apiRouter.use(roomRouter);
apiRouter.use(reservationRouter);
apiRouter.use(reportRouter);
