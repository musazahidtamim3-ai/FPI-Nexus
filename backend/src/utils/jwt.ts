import jwt, { SignOptions } from "jsonwebtoken";
import { env } from "../config/env";
import { UserRole } from "../models/common";
import { UnauthorizedError } from "./AppError";

export interface AccessTokenPayload {
  sub: string;
  role: UserRole;
  tokenVersion: number;
  type: "access";
}

export interface RefreshTokenPayload {
  sub: string;
  tokenVersion: number;
  type: "refresh";
}

export const signAccessToken = (payload: {
  sub: string;
  role: UserRole;
  tokenVersion: number;
}): string => {
  return jwt.sign(
    { ...payload, type: "access" },
    env.JWT_ACCESS_SECRET,
    { expiresIn: env.JWT_ACCESS_EXPIRES_IN as SignOptions["expiresIn"] }
  );
};

export const signRefreshToken = (payload: {
  sub: string;
  tokenVersion: number;
}): string => {
  return jwt.sign(
    { ...payload, type: "refresh" },
    env.JWT_REFRESH_SECRET,
    { expiresIn: env.JWT_REFRESH_EXPIRES_IN as SignOptions["expiresIn"] }
  );
};

export const verifyAccessToken = (token: string): AccessTokenPayload => {
  const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as Partial<AccessTokenPayload>;
  if (!decoded || decoded.type !== "access" || !decoded.sub || typeof decoded.tokenVersion !== "number") {
    throw new UnauthorizedError("Invalid access token");
  }
  return decoded as AccessTokenPayload;
};

export const verifyRefreshToken = (token: string): RefreshTokenPayload => {
  const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET) as Partial<RefreshTokenPayload>;
  if (!decoded || decoded.type !== "refresh" || !decoded.sub || typeof decoded.tokenVersion !== "number") {
    throw new UnauthorizedError("Invalid refresh token");
  }
  return decoded as RefreshTokenPayload;
};

export const parseDurationToMs = (duration: string): number => {
  const match = /^(\d+)([smhd])$/.exec(duration.trim());
  if (!match) {
    return 7 * 24 * 60 * 60 * 1000;
  }

  const value = Number(match[1]);
  const unit = match[2];
  const multipliers: Record<string, number> = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  return value * multipliers[unit];
};
