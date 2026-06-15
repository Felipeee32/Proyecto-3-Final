import { Router } from "express";
import { dashboard } from "../controllers/report.controller.js";

export const reportRouter = Router();

reportRouter.get("/reports/dashboard", dashboard);
