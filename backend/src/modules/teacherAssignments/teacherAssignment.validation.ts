import { z } from "zod";
import {
  basePaginationQuerySchema,
  objectIdSchema,
  optionalObjectIdQuerySchema,
  optionalSemesterQuerySchema,
} from "../../utils/pagination";

export const createTeacherAssignmentSchema = z.object({
  teacher: objectIdSchema,
  subject: objectIdSchema,
  academicSession: objectIdSchema,
  department: objectIdSchema.optional(),
  semester: z.coerce.number().int().min(1).max(8).optional(),
});

export const updateTeacherAssignmentSchema = z.object({
  teacher: objectIdSchema.optional(),
  subject: objectIdSchema.optional(),
  academicSession: objectIdSchema.optional(),
  department: objectIdSchema.optional(),
  semester: z.coerce.number().int().min(1).max(8).optional(),
});

export const listTeacherAssignmentsQuerySchema = basePaginationQuerySchema.extend({
  teacher: optionalObjectIdQuerySchema,
  subject: optionalObjectIdQuerySchema,
  department: optionalObjectIdQuerySchema,
  academicSession: optionalObjectIdQuerySchema,
  semester: optionalSemesterQuerySchema,
});

export type CreateTeacherAssignmentInput = z.infer<
  typeof createTeacherAssignmentSchema
>;
export type UpdateTeacherAssignmentInput = z.infer<
  typeof updateTeacherAssignmentSchema
>;
