import { z } from "zod";
import { Semester, USER_ROLES } from "../../models/common";
import {
  basePaginationQuerySchema,
  objectIdSchema,
  optionalBooleanQuerySchema,
  optionalObjectIdQuerySchema,
  optionalSemesterQuerySchema,
} from "../../utils/pagination";

const emptyToUndefined = (val: unknown) =>
  typeof val === "string" && val.trim() === "" ? undefined : val;

const targetRolesSchema = z
  .array(z.enum(USER_ROLES))
  .min(1, "At least one target audience role is required")
  .transform((roles) => Array.from(new Set(roles)));

const semesterFieldSchema = z.coerce
  .number()
  .int()
  .min(1)
  .max(8)
  .transform((v) => v as Semester);

export const createNoticeSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Notice title must be at least 3 characters")
    .max(200, "Notice title cannot exceed 200 characters"),
  content: z
    .string()
    .trim()
    .min(5, "Notice content must be at least 5 characters")
    .max(5000, "Notice content cannot exceed 5000 characters"),
  targetRoles: targetRolesSchema,
  department: objectIdSchema.optional(),
  semester: semesterFieldSchema.optional(),
  academicSession: objectIdSchema.optional(),
  isPublished: z.boolean().default(false),
  expiresAt: z.coerce.date().optional(),
});

export const updateNoticeSchema = z.object({
  title: z.string().trim().min(3).max(200).optional(),
  content: z.string().trim().min(5).max(5000).optional(),
  targetRoles: targetRolesSchema.optional(),
  department: objectIdSchema.nullable().optional(),
  semester: semesterFieldSchema.nullable().optional(),
  academicSession: objectIdSchema.nullable().optional(),
  isPublished: z.boolean().optional(),
  expiresAt: z.coerce.date().nullable().optional(),
});

export const noticeStatusSchema = z.object({
  isActive: z.boolean(),
});

export const listNoticesQuerySchema = basePaginationQuerySchema.extend({
  targetRole: z.preprocess(emptyToUndefined, z.enum(USER_ROLES).optional()),
  department: optionalObjectIdQuerySchema,
  semester: optionalSemesterQuerySchema,
  academicSession: optionalObjectIdQuerySchema,
  isPublished: optionalBooleanQuerySchema,
});

export type CreateNoticeInput = z.infer<typeof createNoticeSchema>;
export type UpdateNoticeInput = z.infer<typeof updateNoticeSchema>;
