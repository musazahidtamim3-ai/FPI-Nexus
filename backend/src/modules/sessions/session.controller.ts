import { Request, Response } from "express";
import { sendSuccess } from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  createSession,
  getCurrentSession,
  getSessionById,
  listSessions,
  setCurrentSession,
  setSessionStatus,
  updateSession,
} from "./session.service";

export const create = asyncHandler(async (req: Request, res: Response) => {
  const session = await createSession(req.body);
  return sendSuccess(res, session, "Academic session created", 201);
});

export const getAll = asyncHandler(async (req: Request, res: Response) => {
  const result = await listSessions(req.query as Record<string, unknown>);
  return sendSuccess(
    res,
    result.items,
    "Academic sessions fetched",
    200,
    result.meta
  );
});

export const getCurrent = asyncHandler(async (_req: Request, res: Response) => {
  const session = await getCurrentSession();
  return sendSuccess(res, session, "Current academic session fetched");
});

export const getOne = asyncHandler(async (req: Request, res: Response) => {
  const session = await getSessionById(req.params.id as string);
  return sendSuccess(res, session, "Academic session fetched");
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const session = await updateSession(req.params.id as string, req.body);
  return sendSuccess(res, session, "Academic session updated");
});

export const makeCurrent = asyncHandler(async (req: Request, res: Response) => {
  const session = await setCurrentSession(req.params.id as string);
  return sendSuccess(res, session, "Current academic session updated");
});

export const deactivate = asyncHandler(async (req: Request, res: Response) => {
  const session = await setSessionStatus(req.params.id as string, false);
  return sendSuccess(res, session, "Academic session deactivated");
});

export const updateStatus = asyncHandler(async (req: Request, res: Response) => {
  const session = await setSessionStatus(
    req.params.id as string,
    req.body.isActive as boolean
  );
  return sendSuccess(
    res,
    session,
    session.isActive
      ? "Academic session activated"
      : "Academic session deactivated"
  );
});
