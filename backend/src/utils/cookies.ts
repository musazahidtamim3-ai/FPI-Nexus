import { CookieOptions, Response } from "express";
import { env } from "../config/env";
import { parseDurationToMs } from "./jwt";

export const REFRESH_COOKIE_NAME = "fpi_refresh_token";

const getRefreshCookieOptions = (): CookieOptions => {
  const isSecure = env.COOKIE_SECURE || env.NODE_ENV === "production";

  return {
    httpOnly: true,
    secure: isSecure,
    sameSite: isSecure ? "none" : "lax",
    path: "/api/v1/auth",
    maxAge: parseDurationToMs(env.JWT_REFRESH_EXPIRES_IN),
  };
};

export const setRefreshTokenCookie = (res: Response, token: string): void => {
  res.cookie(REFRESH_COOKIE_NAME, token, getRefreshCookieOptions());
};

export const clearRefreshTokenCookie = (res: Response): void => {
  const { maxAge: _maxAge, ...clearOptions } = getRefreshCookieOptions();
  res.clearCookie(REFRESH_COOKIE_NAME, clearOptions);
};
