import { Request, Response } from "express";
import { sendSuccess } from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  createNotice,
  getNoticeById,
  listNotices,
  setNoticePublishState,
  setNoticeStatus,
  updateNotice,
} from "./notice.service";

export const create = asyncHandler(async (req: Request, res: Response) => {
  const notice = await createNotice(req.body, req.user!.id);
  return sendSuccess(res, notice, "Notice created", 201);
});

export const getAll = asyncHandler(async (req: Request, res: Response) => {
  const result = await listNotices(req.query as Record<string, unknown>);
  return sendSuccess(res, result.items, "Notices fetched", 200, result.meta);
});

export const getOne = asyncHandler(async (req: Request, res: Response) => {
  const notice = await getNoticeById(req.params.id as string);
  return sendSuccess(res, notice, "Notice fetched");
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const notice = await updateNotice(req.params.id as string, req.body);
  return sendSuccess(res, notice, "Notice updated");
});

export const publish = asyncHandler(async (req: Request, res: Response) => {
  const notice = await setNoticePublishState(req.params.id as string, true);
  return sendSuccess(res, notice, "Notice published");
});

export const unpublish = asyncHandler(async (req: Request, res: Response) => {
  const notice = await setNoticePublishState(req.params.id as string, false);
  return sendSuccess(res, notice, "Notice unpublished");
});

export const deactivate = asyncHandler(async (req: Request, res: Response) => {
  const notice = await setNoticeStatus(req.params.id as string, false);
  return sendSuccess(res, notice, "Notice deactivated");
});

export const updateStatus = asyncHandler(async (req: Request, res: Response) => {
  const notice = await setNoticeStatus(
    req.params.id as string,
    req.body.isActive as boolean
  );
  return sendSuccess(
    res,
    notice,
    notice.isActive ? "Notice activated" : "Notice deactivated"
  );
});
