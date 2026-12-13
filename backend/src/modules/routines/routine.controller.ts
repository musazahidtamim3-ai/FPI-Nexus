import { Request, Response } from "express";
import { sendSuccess } from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  createRoutine,
  getRoutineById,
  listRoutines,
  setRoutineStatus,
  updateRoutine,
} from "./routine.service";

export const create = asyncHandler(async (req: Request, res: Response) => {
  const routine = await createRoutine(req.body, req.user!.id);
  return sendSuccess(res, routine, "Routine created", 201);
});

export const getAll = asyncHandler(async (req: Request, res: Response) => {
  const result = await listRoutines(req.query as Record<string, unknown>);
  return sendSuccess(res, result.items, "Routines fetched", 200, result.meta);
});

export const getOne = asyncHandler(async (req: Request, res: Response) => {
  const routine = await getRoutineById(req.params.id as string);
  return sendSuccess(res, routine, "Routine fetched");
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const routine = await updateRoutine(req.params.id as string, req.body);
  return sendSuccess(res, routine, "Routine updated");
});

export const deactivate = asyncHandler(async (req: Request, res: Response) => {
  const routine = await setRoutineStatus(req.params.id as string, false);
  return sendSuccess(res, routine, "Routine deactivated");
});

export const updateStatus = asyncHandler(async (req: Request, res: Response) => {
  const routine = await setRoutineStatus(
    req.params.id as string,
    req.body.isActive as boolean
  );
  return sendSuccess(
    res,
    routine,
    routine.isActive ? "Routine activated" : "Routine deactivated"
  );
});
