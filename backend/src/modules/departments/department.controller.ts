import { Request, Response } from "express";
import { sendSuccess } from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  createDepartment,
  getDepartmentById,
  listDepartments,
  setDepartmentStatus,
  updateDepartment,
} from "./department.service";

export const create = asyncHandler(async (req: Request, res: Response) => {
  const department = await createDepartment(req.body);
  return sendSuccess(res, department, "Department created", 201);
});

export const getAll = asyncHandler(async (req: Request, res: Response) => {
  const result = await listDepartments(req.query as Record<string, unknown>);
  return sendSuccess(res, result.items, "Departments fetched", 200, result.meta);
});

export const getOne = asyncHandler(async (req: Request, res: Response) => {
  const department = await getDepartmentById(req.params.id as string);
  return sendSuccess(res, department, "Department fetched");
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const department = await updateDepartment(req.params.id as string, req.body);
  return sendSuccess(res, department, "Department updated");
});

export const deactivate = asyncHandler(async (req: Request, res: Response) => {
  const department = await setDepartmentStatus(req.params.id as string, false);
  return sendSuccess(res, department, "Department deactivated");
});

export const updateStatus = asyncHandler(async (req: Request, res: Response) => {
  const department = await setDepartmentStatus(
    req.params.id as string,
    req.body.isActive as boolean
  );
  return sendSuccess(
    res,
    department,
    department.isActive ? "Department activated" : "Department deactivated"
  );
});
