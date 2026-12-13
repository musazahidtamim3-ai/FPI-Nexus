import { Request, Response } from "express";
import { sendSuccess } from "../../utils/apiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  REFRESH_COOKIE_NAME,
  clearRefreshTokenCookie,
  setRefreshTokenCookie,
} from "../../utils/cookies";
import {
  changeUserPassword,
  getCurrentUserProfile,
  loginUser,
  logoutUser,
  refreshUserSession,
  updateCurrentUserProfile,
} from "./auth.service";

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { user, accessToken, refreshToken } = await loginUser(req.body);
  setRefreshTokenCookie(res, refreshToken);

  return sendSuccess(
    res,
    { user, accessToken },
    "Login successful"
  );
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const token = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;

  try {
    const { user, accessToken, refreshToken } = await refreshUserSession(token);
    setRefreshTokenCookie(res, refreshToken);

    return sendSuccess(
      res,
      { user, accessToken },
      "Session refreshed"
    );
  } catch (error) {
    clearRefreshTokenCookie(res);
    throw error;
  }
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  const token = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
  await logoutUser(token, req.user?.id);
  clearRefreshTokenCookie(res);

  return sendSuccess(res, null, "Logged out successfully");
});

export const getMe = asyncHandler(async (req: Request, res: Response) => {
  const profile = await getCurrentUserProfile(req.user!.id);
  return sendSuccess(res, profile, "Authenticated user fetched");
});

export const changePassword = asyncHandler(async (req: Request, res: Response) => {
  const { user, accessToken, refreshToken } = await changeUserPassword(
    req.user!.id,
    req.body
  );
  setRefreshTokenCookie(res, refreshToken);

  return sendSuccess(
    res,
    { user, accessToken },
    "Password updated successfully"
  );
});

export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  const user = await updateCurrentUserProfile(req.user!.id, req.body);
  return sendSuccess(res, { user }, "Profile updated successfully");
});
