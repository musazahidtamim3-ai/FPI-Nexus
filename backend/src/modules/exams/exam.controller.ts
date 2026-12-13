import { Request, Response } from "express";
import { sendSuccess } from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  createExam,
  getExamById,
  listExams,
  setExamStatus,
  updateExam,
} from "./exam.service";

export const create = asyncHandler(async (req: Request, res: Response) => {
  const exam = await createExam(req.body, req.user!.id);
  return sendSuccess(res, exam, "Exam created", 201);
});

export const getAll = asyncHandler(async (req: Request, res: Response) => {
  const result = await listExams(req.query as Record<string, unknown>);
  return sendSuccess(res, result.items, "Exams fetched", 200, result.meta);
});

export const getOne = asyncHandler(async (req: Request, res: Response) => {
  const exam = await getExamById(req.params.id as string);
  return sendSuccess(res, exam, "Exam fetched");
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const exam = await updateExam(req.params.id as string, req.body);
  return sendSuccess(res, exam, "Exam updated");
});

export const deactivate = asyncHandler(async (req: Request, res: Response) => {
  const exam = await setExamStatus(req.params.id as string, false);
  return sendSuccess(res, exam, "Exam deactivated");
});

export const updateStatus = asyncHandler(async (req: Request, res: Response) => {
  const exam = await setExamStatus(
    req.params.id as string,
    req.body.isActive as boolean
  );
  return sendSuccess(
    res,
    exam,
    exam.isActive ? "Exam activated" : "Exam deactivated"
  );
});
