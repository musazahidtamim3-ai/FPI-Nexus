import { z } from "zod";
import { Semester } from "../../models/common";
import {
  basePaginationQuerySchema,
  objectIdSchema,
  optionalObjectIdQuerySchema,
  optionalSemesterQuerySchema,
} from "../../utils/pagination";

export const createStudentSchema = z.object({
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
  academicSession: objectIdSchema,
  semester: z.coerce.number().int().min(1).max(8).transform((v) => v as Semester),
  rollNumber: z.string().trim().min(1, "Roll number is required").max(40),
  registrationNumber: z
    .string()
    .trim()
    .min(1, "Registration number is required")
    .max(40),
  guardianName: z.string().trim().max(100).optional(),
  guardianPhone: z.string().trim().max(30).optional(),
  address: z.string().trim().max(300).optional(),
});

export const updateStudentSchema = z.object({
  fullName: z.string().trim().min(2).max(100).optional(),
  phone: z.string().trim().max(30).optional(),
  department: objectIdSchema.optional(),
  academicSession: objectIdSchema.optional(),
  semester: z.coerce.number().int().min(1).max(8).transform((v) => v as Semester).optional(),
  rollNumber: z.string().trim().min(1).max(40).optional(),
  registrationNumber: z.string().trim().min(1).max(40).optional(),
  guardianName: z.string().trim().max(100).optional(),
  guardianPhone: z.string().trim().max(30).optional(),
  address: z.string().trim().max(300).optional(),
});

export const studentStatusSchema = z.object({
  isActive: z.boolean(),
});

export const listStudentsQuerySchema = basePaginationQuerySchema.extend({
  department: optionalObjectIdQuerySchema,
  academicSession: optionalObjectIdQuerySchema,
  semester: optionalSemesterQuerySchema,
});

export type CreateStudentInput = z.infer<typeof createStudentSchema>;
export type UpdateStudentInput = z.infer<typeof updateStudentSchema>;
