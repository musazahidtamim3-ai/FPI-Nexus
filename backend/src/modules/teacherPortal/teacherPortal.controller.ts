import { Request, Response } from "express";
import { sendSuccess } from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  getAssignedSubjectStudents,
  getAssignedSubjects,
  getTeacherAssignedExams,
  getTeacherOwnRoutine,
  getTeacherPerformanceAnalytics,
  getTeacherRelevantNotices,
} from "./teacherPortal.service";

export const assignedSubjects = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await getAssignedSubjects(
      req.user!.id,
      req.query as Record<string, unknown>
    );
    return sendSuccess(
      res,
      result.items,
      "Assigned subjects fetched",
      200,
      result.meta
    );
  }
);

export const assignedSubjectStudents = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await getAssignedSubjectStudents(
      req.user!.id,
      req.params.subjectId as string,
      req.query as Record<string, unknown>
    );
    return sendSuccess(
      res,
      result.items,
      "Assigned subject students fetched",
      200,
      result.meta
    );
  }
);

export const ownRoutine = asyncHandler(async (req: Request, res: Response) => {
  const routine = await getTeacherOwnRoutine(
    req.user!.id,
    req.query as Record<string, unknown>
  );
  return sendSuccess(res, routine, "Teacher routine fetched");
});

export const relevantNotices = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await getTeacherRelevantNotices(
      req.user!.id,
      req.query as Record<string, unknown>
    );
    return sendSuccess(res, result.items, "Notices fetched", 200, result.meta);
  }
);

export const assignedExams = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await getTeacherAssignedExams(
      req.user!.id,
      req.query as Record<string, unknown>
    );
    return sendSuccess(
      res,
      result.items,
      "Assigned exams fetched",
      200,
      result.meta
    );
  }
);

export const performanceAnalytics = asyncHandler(
  async (req: Request, res: Response) => {
    const analytics = await getTeacherPerformanceAnalytics(
      req.user!.id,
      req.query as Record<string, unknown>
    );
    return sendSuccess(res, analytics, "Performance analytics fetched");
  }
);
