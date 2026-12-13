import { Request, Response } from "express";
import { UserRole } from "../../models/common";
import { sendSuccess } from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  createUserAccount,
  getUserById,
  listUsers,
  updateUserRole,
  updateUserStatus,
} from "./user.service";

export const createUser = asyncHandler(async (req: Request, res: Response) => {
  const user = await createUserAccount(req.body);
  return sendSuccess(res, user, "User account created", 201);
});

export const getUsers = asyncHandler(async (req: Request, res: Response) => {
  const result = await listUsers(req.query as Record<string, unknown>);
  return sendSuccess(res, result.items, "Users fetched", 200, result.meta);
});

export const getUser = asyncHandler(async (req: Request, res: Response) => {
  const user = await getUserById(req.params.id as string);
  return sendSuccess(res, user, "User fetched");
});

export const changeUserRole = asyncHandler(async (req: Request, res: Response) => {
  const user = await updateUserRole(
    req.params.id as string,
    req.body.role as UserRole,
    req.user!.id
  );
  return sendSuccess(res, user, "User role updated");
});

export const changeUserStatus = asyncHandler(async (req: Request, res: Response) => {
  const user = await updateUserStatus(
    req.params.id as string,
    req.body.isActive as boolean,
    req.user!.id
  );
  return sendSuccess(
    res,
    user,
    user.isActive ? "User account activated" : "User account deactivated"
  );
});
