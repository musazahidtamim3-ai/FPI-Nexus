import { Request, Response } from "express";
import { sendSuccess } from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  createTeacherAssignment,
  deactivateTeacherAssignment,
  getTeacherAssignmentById,
  listTeacherAssignments,
  updateTeacherAssignment,
} from "./teacherAssignment.service";

export const create = asyncHandler(async (req: Request, res: Response) => {
  const assignment = await createTeacherAssignment(req.body, req.user!.id);
  return sendSuccess(res, assignment, "Teacher assignment created", 201);
});

export const getAll = asyncHandler(async (req: Request, res: Response) => {
  const result = await listTeacherAssignments(
    req.query as Record<string, unknown>
  );
  return sendSuccess(
    res,
    result.items,
    "Teacher assignments fetched",
    200,
    result.meta
  );
});

export const getOne = asyncHandler(async (req: Request, res: Response) => {
  const assignment = await getTeacherAssignmentById(req.params.id as string);
  return sendSuccess(res, assignment, "Teacher assignment fetched");
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const assignment = await updateTeacherAssignment(
    req.params.id as string,
    req.body
  );
  return sendSuccess(res, assignment, "Teacher assignment updated");
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  const assignment = await deactivateTeacherAssignment(req.params.id as string);
  return sendSuccess(res, assignment, "Teacher assignment deactivated");
});
