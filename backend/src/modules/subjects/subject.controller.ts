import { Request, Response } from "express";
import { sendSuccess } from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  createSubject,
  getSubjectById,
  listSubjects,
  setSubjectStatus,
  updateSubject,
} from "./subject.service";

export const create = asyncHandler(async (req: Request, res: Response) => {
  const subject = await createSubject(req.body);
  return sendSuccess(res, subject, "Subject created", 201);
});

export const getAll = asyncHandler(async (req: Request, res: Response) => {
  const result = await listSubjects(req.query as Record<string, unknown>);
  return sendSuccess(res, result.items, "Subjects fetched", 200, result.meta);
});

export const getOne = asyncHandler(async (req: Request, res: Response) => {
  const subject = await getSubjectById(req.params.id as string);
  return sendSuccess(res, subject, "Subject fetched");
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const subject = await updateSubject(req.params.id as string, req.body);
  return sendSuccess(res, subject, "Subject updated");
});

export const deactivate = asyncHandler(async (req: Request, res: Response) => {
  const subject = await setSubjectStatus(req.params.id as string, false);
  return sendSuccess(res, subject, "Subject deactivated");
});

export const updateStatus = asyncHandler(async (req: Request, res: Response) => {
  const subject = await setSubjectStatus(
    req.params.id as string,
    req.body.isActive as boolean
  );
  return sendSuccess(
    res,
    subject,
    subject.isActive ? "Subject activated" : "Subject deactivated"
  );
});
