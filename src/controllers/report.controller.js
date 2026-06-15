import { dashboardReport } from "../services/report.service.js";

export async function dashboard(req, res, next) {
  try {
    res.json(await dashboardReport());
  } catch (error) {
    next(error);
  }
}
