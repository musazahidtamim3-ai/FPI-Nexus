import { z } from "zod";
import {
  basePaginationQuerySchema,
  objectIdSchema,
  optionalObjectIdQuerySchema,
} from "../../utils/pagination";

export const createTeacherSchema = z.object({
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
  phone: z.string().trim().max(30).optional(),
  department: objectIdSchema,
  employeeId: z.string().trim().min(1).max(40).optional(),
  designation: z
    .string()
    .trim()
    .min(2, "Designation must be at least 2 characters")
    .max(80),
  qualification: z.string().trim().max(150).optional(),
  joiningDate: z.coerce.date().optional(),
});

export const updateTeacherSchema = z.object({
  fullName: z.string().trim().min(2).max(100).optional(),
  phone: z.string().trim().max(30).optional(),
  department: objectIdSchema.optional(),
  employeeId: z.string().trim().min(1).max(40).optional(),
  designation: z.string().trim().min(2).max(80).optional(),
  qualification: z.string().trim().max(150).optional(),
  joiningDate: z.coerce.date().optional(),
});

export const teacherStatusSchema = z.object({
  isActive: z.boolean(),
});

export const listTeachersQuerySchema = basePaginationQuerySchema.extend({
  department: optionalObjectIdQuerySchema,
});

export type CreateTeacherInput = z.infer<typeof createTeacherSchema>;
export type UpdateTeacherInput = z.infer<typeof updateTeacherSchema>;
