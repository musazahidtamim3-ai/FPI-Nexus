import { Response } from "express";

export interface ApiSuccessPayload<T> {
  success: true;
  message: string;
  data: T;
  meta?: Record<string, unknown>;
}

export interface ApiErrorPayload {
  success: false;
  message: string;
  code: string;
  errors?: unknown;
  stack?: string;
}

export const sendSuccess = <T>(
  res: Response,
  data: T,
  message = "Request successful",
  statusCode = 200,
  meta?: Record<string, unknown>
): Response<ApiSuccessPayload<T>> => {
  const payload: ApiSuccessPayload<T> = {
    success: true,
    message,
    data,
  };

  if (meta) {
    payload.meta = meta;
  }

  return res.status(statusCode).json(payload);
};
