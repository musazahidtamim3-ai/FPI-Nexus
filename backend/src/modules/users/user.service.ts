import bcrypt from "bcrypt";
import { Student, Teacher, User } from "../../models";
import { UserRole } from "../../models/common";
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from "../../utils/AppError";
import { BCRYPT_SALT_ROUNDS, sanitizeUser } from "../auth/auth.service";
import {
  buildPaginationMeta,
  escapeRegex,
  parseBooleanFilter,
  parsePagination,
} from "../../utils/pagination";
import { CreateUserInput } from "./user.validation";

export const createUserAccount = async (input: CreateUserInput) => {
  const existing = await User.findOne({ email: input.email.toLowerCase() });
  if (existing) {
    throw new ConflictError("A user with this email already exists");
  }

  const hashedPassword = await bcrypt.hash(input.password, BCRYPT_SALT_ROUNDS);

  const user = await User.create({
    fullName: input.fullName,
    email: input.email.toLowerCase(),
    password: hashedPassword,
    role: input.role,
    phone: input.phone,
  });

  return sanitizeUser(user);
};

export const listUsers = async (filters: Record<string, unknown>) => {
  const { page, limit, skip, sortDirection } = parsePagination(filters);
  const query: Record<string, unknown> = {};

  if (typeof filters.role === "string" && filters.role) {
    query.role = filters.role;
  }
  const isActive = parseBooleanFilter(filters.isActive);
  if (isActive !== undefined) {
    query.isActive = isActive;
  }
  if (typeof filters.search === "string" && filters.search.trim()) {
    const regex = new RegExp(escapeRegex(filters.search.trim()), "i");
    query.$or = [{ fullName: regex }, { email: regex }];
  }

  const [users, total] = await Promise.all([
    User.find(query)
      .sort({ createdAt: sortDirection })
      .skip(skip)
      .limit(limit),
    User.countDocuments(query),
  ]);

  return {
    items: users.map(sanitizeUser),
    meta: buildPaginationMeta(total, page, limit),
  };
};

export const getUserById = async (userId: string) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new NotFoundError("User not found");
  }
  return sanitizeUser(user);
};

export const updateUserRole = async (
  targetUserId: string,
  newRole: UserRole,
  actorUserId: string
) => {
  if (targetUserId === actorUserId) {
    throw new BadRequestError("Administrators cannot change their own role");
  }

  const user = await User.findById(targetUserId);
  if (!user) {
    throw new NotFoundError("User not found");
  }

  if (user.role === newRole) {
    return sanitizeUser(user);
  }

  user.role = newRole;
  user.tokenVersion += 1;
  await user.save();

  return sanitizeUser(user);
};

export const updateUserStatus = async (
  targetUserId: string,
  isActive: boolean,
  actorUserId: string
) => {
  if (targetUserId === actorUserId && !isActive) {
    throw new BadRequestError("Administrators cannot deactivate their own account");
  }

  const user = await User.findById(targetUserId);
  if (!user) {
    throw new NotFoundError("User not found");
  }

  user.isActive = isActive;
  user.deactivatedAt = isActive ? undefined : new Date();
  if (!isActive) {
    user.tokenVersion += 1;
  }
  await user.save();

  const profileUpdate = isActive
    ? { isActive: true, $unset: { deactivatedAt: 1 } }
    : { isActive: false, deactivatedAt: new Date() };

  if (user.role === "student") {
    await Student.updateOne({ user: user._id }, profileUpdate);
  } else if (user.role === "teacher") {
    await Teacher.updateOne({ user: user._id }, profileUpdate);
  }

  return sanitizeUser(user);
};
