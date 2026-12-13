import { z } from "zod";
import { Semester } from "../../models/common";
import {
  basePaginationQuerySchema,
  objectIdSchema,
  optionalObjectIdQuerySchema,
  optionalSemesterQuerySchema,
} from "../../utils/pagination";

export const createSubjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Subject name must be at least 2 characters")
    .max(150, "Subject name cannot exceed 150 characters"),
  code: z
    .string()
    .trim()
    .min(2, "Subject code must be at least 2 characters")
    .max(30, "Subject code cannot exceed 30 characters")
    .toUpperCase(),
  department: objectIdSchema,
  semester: z.coerce.number().int().min(1).max(8).transform((v) => v as Semester),
  credits: z.coerce.number().min(0.5).max(10),
  description: z.string().trim().max(500).optional(),
});

export const updateSubjectSchema = createSubjectSchema.partial();

export const subjectStatusSchema = z.object({
  isActive: z.boolean(),
});

export const listSubjectsQuerySchema = basePaginationQuerySchema.extend({
  department: optionalObjectIdQuerySchema,
  semester: optionalSemesterQuerySchema,
});

export type CreateSubjectInput = z.infer<typeof createSubjectSchema>;
export type UpdateSubjectInput = z.infer<typeof updateSubjectSchema>;
