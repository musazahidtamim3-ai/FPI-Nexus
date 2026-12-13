import { z } from "zod";
import { USER_ROLES } from "../../models/common";
import { basePaginationQuerySchema } from "../../utils/pagination";

const emptyToUndefined = (val: unknown) =>
  typeof val === "string" && val.trim() === "" ? undefined : val;

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const userIdParamsSchema = z.object({
  id: z.string().regex(objectIdRegex, "Invalid user ID"),
});

export const createUserSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(100, "Full name cannot exceed 100 characters"),
  email: z
    .string()
    .trim()
    .email("Please provide a valid email address")
    .toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password cannot exceed 128 characters"),
  role: z.enum(USER_ROLES),
  phone: z.string().trim().max(30).optional(),
});

export const updateUserRoleSchema = z.object({
  role: z.enum(USER_ROLES),
});

export const updateUserStatusSchema = z.object({
  isActive: z.boolean(),
});

export const listUsersQuerySchema = basePaginationQuerySchema.extend({
  role: z.preprocess(emptyToUndefined, z.enum(USER_ROLES).optional()),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserRoleInput = z.infer<typeof updateUserRoleSchema>;
export type UpdateUserStatusInput = z.infer<typeof updateUserStatusSchema>;
