import { Request, Response } from "express";
import { sendSuccess } from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  listTeacherResults,
  publishBulkResults,
  publishSingleResult,
  updateTeacherResult,
} from "./result.service";

export const create = asyncHandler(async (req: Request, res: Response) => {
  const result = await publishSingleResult(req.user!.id, req.body);
  return sendSuccess(res, result, "Result published", 201);
});

export const createBulk = asyncHandler(async (req: Request, res: Response) => {
  const results = await publishBulkResults(req.user!.id, req.body);
  return sendSuccess(res, results, "Results published", 201);
});

export const getAll = asyncHandler(async (req: Request, res: Response) => {
  const result = await listTeacherResults(
    req.user!.id,
    req.query as Record<string, unknown>
  );
  return sendSuccess(res, result.items, "Results fetched", 200, result.meta);
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const result = await updateTeacherResult(
    req.user!.id,
    req.params.id as string,
    req.body
  );
  return sendSuccess(res, result, "Result updated");
});
