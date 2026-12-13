import { z } from "zod";
import {
  optionalObjectIdQuerySchema,
  optionalSemesterQuerySchema,
} from "../../utils/pagination";

const emptyToUndefined = (val: unknown) =>
  typeof val === "string" && val.trim() === "" ? undefined : val;

export const adminAttendanceAnalyticsQuerySchema = z.object({
  department: optionalObjectIdQuerySchema,
  academicSession: optionalObjectIdQuerySchema,
  semester: optionalSemesterQuerySchema,
  startDate: z.preprocess(emptyToUndefined, z.coerce.date().optional()),
  endDate: z.preprocess(emptyToUndefined, z.coerce.date().optional()),
});

export const adminPerformanceAnalyticsQuerySchema = z.object({
  department: optionalObjectIdQuerySchema,
  academicSession: optionalObjectIdQuerySchema,
  semester: optionalSemesterQuerySchema,
  exam: optionalObjectIdQuerySchema,
});
