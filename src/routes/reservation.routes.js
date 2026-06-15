import { Router } from "express";
import { destroy, index, show, store, update } from "../controllers/reservation.controller.js";

export const reservationRouter = Router();

reservationRouter.get("/reservations", index);
reservationRouter.post("/reservations", store);
reservationRouter.get("/reservations/:id", show);
reservationRouter.put("/reservations/:id", update);
reservationRouter.delete("/reservations/:id", destroy);
