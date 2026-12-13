import { z } from "zod";
import { DAYS_OF_WEEK } from "../../models/common";
import {
  basePaginationQuerySchema,
  objectIdSchema,
  optionalObjectIdQuerySchema,
} from "../../utils/pagination";

const emptyToUndefined = (val: unknown) =>
  typeof val === "string" && val.trim() === "" ? undefined : val;

export const subjectIdParamsSchema = z.object({
  subjectId: objectIdSchema,
});

export const listAssignedSubjectsQuerySchema = basePaginationQuerySchema.extend({
  academicSession: optionalObjectIdQuerySchema,
});

export const listAssignedSubjectStudentsQuerySchema =
  basePaginationQuerySchema.extend({
    academicSession: optionalObjectIdQuerySchema,
  });

export const listTeacherRoutineQuerySchema = z.object({
  academicSession: optionalObjectIdQuerySchema,
  dayOfWeek: z.preprocess(emptyToUndefined, z.enum(DAYS_OF_WEEK).optional()),
});

export const listTeacherNoticesQuerySchema = basePaginationQuerySchema.extend({
  academicSession: optionalObjectIdQuerySchema,
});

export const listTeacherExamsQuerySchema = basePaginationQuerySchema.extend({
  academicSession: optionalObjectIdQuerySchema,
  subject: optionalObjectIdQuerySchema,
});

export const teacherAnalyticsQuerySchema = z.object({
  subject: optionalObjectIdQuerySchema,
  academicSession: optionalObjectIdQuerySchema,
  exam: optionalObjectIdQuerySchema,
});
