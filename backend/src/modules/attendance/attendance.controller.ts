import { Request, Response } from "express";
import { sendSuccess } from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  getTeacherAttendanceById,
  listTeacherAttendanceHistory,
  submitAttendance,
} from "./attendance.service";

export const create = asyncHandler(async (req: Request, res: Response) => {
  const attendance = await submitAttendance(req.user!.id, req.body);
  return sendSuccess(res, attendance, "Attendance submitted successfully", 201);
});

export const getHistory = asyncHandler(async (req: Request, res: Response) => {
  const result = await listTeacherAttendanceHistory(
    req.user!.id,
    req.query as Record<string, unknown>
  );
  return sendSuccess(
    res,
    result.items,
    "Attendance history fetched",
    200,
    result.meta
  );
});

export const getOne = asyncHandler(async (req: Request, res: Response) => {
  const attendance = await getTeacherAttendanceById(
    req.user!.id,
    req.params.id as string
  );
  return sendSuccess(res, attendance, "Attendance record fetched");
});
