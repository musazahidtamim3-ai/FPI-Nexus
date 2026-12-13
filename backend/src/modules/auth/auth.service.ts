import bcrypt from "bcrypt";
import { IUser, Student, Teacher, User } from "../../models";
import {
  BadRequestError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} from "../../utils/AppError";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../../utils/jwt";
import {
  ChangePasswordInput,
  LoginInput,
  UpdateProfileInput,
} from "./auth.validation";

export const BCRYPT_SALT_ROUNDS = 12;

export const sanitizeUser = (user: IUser) => ({
  id: user._id.toString(),
  fullName: user.fullName,
  email: user.email,
  role: user.role,
  phone: user.phone ?? null,
  avatarUrl: user.avatarUrl ?? null,
  isActive: user.isActive,
  lastLoginAt: user.lastLoginAt ?? null,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const ensureActiveAccount = async (user: IUser): Promise<void> => {
  if (!user.isActive) {
    throw new ForbiddenError(
      "Your account has been deactivated. Contact an administrator."
    );
  }

  if (user.role === "student") {
    const studentProfile = await Student.findOne({ user: user._id }).select("isActive");
    if (studentProfile && !studentProfile.isActive) {
      throw new ForbiddenError(
        "Your student profile has been deactivated. Contact an administrator."
      );
    }
  } else if (user.role === "teacher") {
    const teacherProfile = await Teacher.findOne({ user: user._id }).select("isActive");
    if (teacherProfile && !teacherProfile.isActive) {
      throw new ForbiddenError(
        "Your teacher profile has been deactivated. Contact an administrator."
      );
    }
  }
};

const issueTokenPair = (user: IUser) => {
  const accessToken = signAccessToken({
    sub: user._id.toString(),
    role: user.role,
    tokenVersion: user.tokenVersion,
  });
  const refreshToken = signRefreshToken({
    sub: user._id.toString(),
    tokenVersion: user.tokenVersion,
  });
  return { accessToken, refreshToken };
};

export const loginUser = async (input: LoginInput) => {
  const user = await User.findOne({ email: input.email.toLowerCase() }).select(
    "+password"
  );

  if (!user) {
    throw new UnauthorizedError("Invalid email or password");
  }

  const isPasswordValid = await bcrypt.compare(input.password, user.password);
  if (!isPasswordValid) {
    throw new UnauthorizedError("Invalid email or password");
  }

  await ensureActiveAccount(user);

  user.lastLoginAt = new Date();
  await user.save();

  const { accessToken, refreshToken } = issueTokenPair(user);

  return {
    user: sanitizeUser(user),
    accessToken,
    refreshToken,
  };
};

export const refreshUserSession = async (refreshToken?: string) => {
  if (!refreshToken) {
    throw new UnauthorizedError("Refresh token is missing");
  }

  const payload = verifyRefreshToken(refreshToken);
  const user = await User.findById(payload.sub);

  if (!user) {
    throw new UnauthorizedError("User account no longer exists");
  }

  if (user.tokenVersion !== payload.tokenVersion) {
    throw new UnauthorizedError("Refresh token has been revoked");
  }

  await ensureActiveAccount(user);

  const tokens = issueTokenPair(user);

  return {
    user: sanitizeUser(user),
    ...tokens,
  };
};

export const logoutUser = async (refreshToken?: string, userId?: string) => {
  let targetUserId = userId;

  if (!targetUserId && refreshToken) {
    try {
      const payload = verifyRefreshToken(refreshToken);
      targetUserId = payload.sub;
    } catch {
      return;
    }
  }

  if (targetUserId) {
    await User.findByIdAndUpdate(targetUserId, { $inc: { tokenVersion: 1 } });
  }
};

export const getCurrentUserProfile = async (userId: string) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new NotFoundError("User not found");
  }

  await ensureActiveAccount(user);

  let profile: unknown = null;

  if (user.role === "student") {
    profile = await Student.findOne({ user: user._id })
      .populate("department", "name code")
      .populate("academicSession", "name startDate endDate isCurrent")
      .lean();
  } else if (user.role === "teacher") {
    profile = await Teacher.findOne({ user: user._id })
      .populate("department", "name code")
      .lean();
  }

  return {
    user: sanitizeUser(user),
    profile,
  };
};

export const changeUserPassword = async (
  userId: string,
  input: ChangePasswordInput
) => {
  const user = await User.findById(userId).select("+password");
  if (!user) {
    throw new NotFoundError("User not found");
  }

  await ensureActiveAccount(user);

  const isCurrentValid = await bcrypt.compare(input.currentPassword, user.password);
  if (!isCurrentValid) {
    throw new BadRequestError("Current password is incorrect");
  }

  user.password = await bcrypt.hash(input.newPassword, BCRYPT_SALT_ROUNDS);
  user.tokenVersion += 1;
  await user.save();

  const { accessToken, refreshToken } = issueTokenPair(user);

  return {
    user: sanitizeUser(user),
    accessToken,
    refreshToken,
  };
};

export const updateCurrentUserProfile = async (
  userId: string,
  input: UpdateProfileInput
) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new NotFoundError("User not found");
  }

  await ensureActiveAccount(user);

  user.fullName = input.fullName;
  if (input.phone !== undefined) {
    user.phone = input.phone || undefined;
  }
  await user.save();

  return sanitizeUser(user);
};
