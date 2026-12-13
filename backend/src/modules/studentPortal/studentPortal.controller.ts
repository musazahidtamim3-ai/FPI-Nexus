
import { Request, Response } from "express";
import { sendSuccess } from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import {
     getStudentOverview,
     getStudentProfile,
     listStudentRoutine,
     listStudentAttendance,
     listStudentMaterials,
     listStudentExams,
     listStudentResults,
     listStudentNotices,
} from "./studentPortal.service";

export const getOverview = asyncHandler(async (req: Request, res: Response) => {
     const data = await getStudentOverview(req.user!.id);
     return sendSuccess(res, data, "Student overview fetched");
});

export const getProfile = asyncHandler(async (req: Request, res: Response) => {
     const data = await getStudentProfile(req.user!.id);
     return sendSuccess(res, data, "Student profile fetched");
});

export const getRoutine = asyncHandler(async (req: Request, res: Response) => {
     const result = await listStudentRoutine(
          req.user!.id,
          req.query as Record<string, unknown>
     );
     return sendSuccess(res, result.items, "Routine fetched", 200, result.meta);
});

export const getAttendance = asyncHandler(async (req: Request, res: Response) => {
     const result = await listStudentAttendance(
          req.user!.id,
          req.query as Record<string, unknown>
     );
     return sendSuccess(res, result.items, "Attendance fetched", 200, result.meta);
});

export const getMaterials = asyncHandler(async (req: Request, res: Response) => {
     const result = await listStudentMaterials(
          req.user!.id,
          req.query as Record<string, unknown>
     );
     return sendSuccess(res, result.items, "Materials fetched", 200, result.meta);
});

export const getExams = asyncHandler(async (req: Request, res: Response) => {
     const result = await listStudentExams(
          req.user!.id,
          req.query as Record<string, unknown>
     );
     return sendSuccess(res, result.items, "Exams fetched", 200, result.meta);
});

export const getResults = asyncHandler(async (req: Request, res: Response) => {
     const result = await listStudentResults(
          req.user!.id,
          req.query as Record<string, unknown>
     );
     return sendSuccess(res, result.items, "Results fetched", 200, result.meta);
});

export const getNotices = asyncHandler(async (req: Request, res: Response) => {
     const result = await listStudentNotices(
          req.user!.id,
          req.query as Record<string, unknown>
     );
     return sendSuccess(res, result.items, "Notices fetched", 200, result.meta);
});
