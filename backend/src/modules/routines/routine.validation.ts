import { z } from "zod";
import { DAYS_OF_WEEK, Semester } from "../../models/common";
import {
  basePaginationQuerySchema,
  objectIdSchema,
  optionalObjectIdQuerySchema,
  optionalSemesterQuerySchema,
} from "../../utils/pagination";

const TIME_24H_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

const emptyToUndefined = (val: unknown) =>
  typeof val === "string" && val.trim() === "" ? undefined : val;

export const createRoutineSchema = z
  .object({
    department: objectIdSchema,
    academicSession: objectIdSchema,
    semester: z.coerce
      .number()
      .int()
      .min(1)
      .max(8)
      .transform((v) => v as Semester),
    subject: objectIdSchema,
    teacher: objectIdSchema,
    dayOfWeek: z.enum(DAYS_OF_WEEK),
    startTime: z
      .string()
      .trim()
      .regex(TIME_24H_REGEX, "Start time must be in HH:MM (24-hour) format"),
    endTime: z
      .string()
      .trim()
      .regex(TIME_24H_REGEX, "End time must be in HH:MM (24-hour) format"),
    room: z
      .string()
      .trim()
      .min(1, "Room is required")
      .max(40, "Room cannot exceed 40 characters"),
  })
  .refine((data) => data.endTime > data.startTime, {
    message: "End time must be after start time",
    path: ["endTime"],
  });

export const updateRoutineSchema = z.object({
  department: objectIdSchema.optional(),
  academicSession: objectIdSchema.optional(),
  semester: z.coerce
    .number()
    .int()
    .min(1)
    .max(8)
    .transform((v) => v as Semester)
    .optional(),
  subject: objectIdSchema.optional(),
  teacher: objectIdSchema.optional(),
  dayOfWeek: z.enum(DAYS_OF_WEEK).optional(),
  startTime: z
    .string()
    .trim()
    .regex(TIME_24H_REGEX, "Start time must be in HH:MM (24-hour) format")
    .optional(),
  endTime: z
    .string()
    .trim()
    .regex(TIME_24H_REGEX, "End time must be in HH:MM (24-hour) format")
    .optional(),
  room: z.string().trim().min(1).max(40).optional(),
});

export const routineStatusSchema = z.object({
  isActive: z.boolean(),
});

export const listRoutinesQuerySchema = basePaginationQuerySchema.extend({
  department: optionalObjectIdQuerySchema,
  academicSession: optionalObjectIdQuerySchema,
  semester: optionalSemesterQuerySchema,
  teacher: optionalObjectIdQuerySchema,
  subject: optionalObjectIdQuerySchema,
  dayOfWeek: z.preprocess(emptyToUndefined, z.enum(DAYS_OF_WEEK).optional()),
  room: z.string().trim().optional(),
});

export type CreateRoutineInput = z.infer<typeof createRoutineSchema>;
export type UpdateRoutineInput = z.infer<typeof updateRoutineSchema>;
