import { Router } from "express";
import { availability, destroy, index, show, store, update } from "../controllers/room.controller.js";

export const roomRouter = Router();

roomRouter.get("/availability", availability);
roomRouter.get("/rooms", index);
roomRouter.post("/rooms", store);
roomRouter.get("/rooms/:id", show);
roomRouter.put("/rooms/:id", update);
roomRouter.delete("/rooms/:id", destroy);
