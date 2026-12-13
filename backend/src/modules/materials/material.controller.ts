import { Request, Response } from "express";
import { sendSuccess } from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  deleteTeacherMaterial,
  listTeacherMaterials,
  updateTeacherMaterial,
  uploadStudyMaterial,
} from "./material.service";

export const upload = asyncHandler(async (req: Request, res: Response) => {
  const material = await uploadStudyMaterial(req.user!.id, req.body, req.file);
  return sendSuccess(res, material, "Study material uploaded", 201);
});

export const getAll = asyncHandler(async (req: Request, res: Response) => {
  const result = await listTeacherMaterials(
    req.user!.id,
    req.query as Record<string, unknown>
  );
  return sendSuccess(
    res,
    result.items,
    "Study materials fetched",
    200,
    result.meta
  );
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const material = await updateTeacherMaterial(
    req.user!.id,
    req.params.id as string,
    req.body
  );
  return sendSuccess(res, material, "Study material updated");
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  const material = await deleteTeacherMaterial(
    req.user!.id,
    req.params.id as string
  );
  return sendSuccess(res, material, "Study material removed");
});
