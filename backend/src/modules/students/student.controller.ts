import { Request, Response } from "express";
import { sendSuccess } from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  createStudent,
  getStudentById,
  listStudents,
  setStudentStatus,
  updateStudent,
} from "./student.service";

export const create = asyncHandler(async (req: Request, res: Response) => {
  const student = await createStudent(req.body);
  return sendSuccess(res, student, "Student account created", 201);
});

export const getAll = asyncHandler(async (req: Request, res: Response) => {
  const result = await listStudents(req.query as Record<string, unknown>);
  return sendSuccess(res, result.items, "Students fetched", 200, result.meta);
});

export const getOne = asyncHandler(async (req: Request, res: Response) => {
  const student = await getStudentById(req.params.id as string);
  return sendSuccess(res, student, "Student fetched");
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const student = await updateStudent(req.params.id as string, req.body);
  return sendSuccess(res, student, "Student updated");
});

export const deactivate = asyncHandler(async (req: Request, res: Response) => {
  const student = await setStudentStatus(req.params.id as string, false);
  return sendSuccess(res, student, "Student deactivated");
});

export const updateStatus = asyncHandler(async (req: Request, res: Response) => {
  const student = await setStudentStatus(
    req.params.id as string,
    req.body.isActive as boolean
  );
  return sendSuccess(
    res,
    student,
    student.isActive ? "Student activated" : "Student deactivated"
  );
});
