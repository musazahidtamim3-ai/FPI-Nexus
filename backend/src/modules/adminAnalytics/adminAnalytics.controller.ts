import { Request, Response } from "express";
import { sendSuccess } from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  getAdminAttendanceAnalytics,
  getAdminOverviewAnalytics,
  getAdminPerformanceAnalytics,
} from "./adminAnalytics.service";

export const overview = asyncHandler(async (_req: Request, res: Response) => {
  const data = await getAdminOverviewAnalytics();
  return sendSuccess(res, data, "Admin overview analytics fetched");
});

export const attendanceAnalytics = asyncHandler(
  async (req: Request, res: Response) => {
    const data = await getAdminAttendanceAnalytics(
      req.query as Record<string, unknown>
    );
    return sendSuccess(res, data, "Admin attendance analytics fetched");
  }
);

export const performanceAnalytics = asyncHandler(
  async (req: Request, res: Response) => {
    const data = await getAdminPerformanceAnalytics(
      req.query as Record<string, unknown>
    );
    return sendSuccess(res, data, "Admin performance analytics fetched");
  }
);
