import { Request, Response } from "express";
import { sendSuccess } from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  createTeacher,
  getTeacherById,
  listTeachers,
  setTeacherStatus,
  updateTeacher,
} from "./teacher.service";

export const create = asyncHandler(async (req: Request, res: Response) => {
  const teacher = await createTeacher(req.body);
  return sendSuccess(res, teacher, "Teacher account created", 201);
});

export const getAll = asyncHandler(async (req: Request, res: Response) => {
  const result = await listTeachers(req.query as Record<string, unknown>);
  return sendSuccess(res, result.items, "Teachers fetched", 200, result.meta);
});

export const getOne = asyncHandler(async (req: Request, res: Response) => {
  const teacher = await getTeacherById(req.params.id as string);
  return sendSuccess(res, teacher, "Teacher fetched");
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const teacher = await updateTeacher(req.params.id as string, req.body);
  return sendSuccess(res, teacher, "Teacher updated");
});

export const deactivate = asyncHandler(async (req: Request, res: Response) => {
  const teacher = await setTeacherStatus(req.params.id as string, false);
  return sendSuccess(res, teacher, "Teacher deactivated");
});

export const updateStatus = asyncHandler(async (req: Request, res: Response) => {
  const teacher = await setTeacherStatus(
    req.params.id as string,
    req.body.isActive as boolean
  );
  return sendSuccess(
    res,
    teacher,
    teacher.isActive ? "Teacher activated" : "Teacher deactivated"
  );
});
