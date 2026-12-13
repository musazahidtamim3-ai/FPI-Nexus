import { z } from "zod";
import { EXAM_TYPES, Semester } from "../../models/common";
import {
  basePaginationQuerySchema,
  objectIdSchema,
  optionalObjectIdQuerySchema,
  optionalSemesterQuerySchema,
} from "../../utils/pagination";

const emptyToUndefined = (val: unknown) =>
  typeof val === "string" && val.trim() === "" ? undefined : val;

export const toUtcDayValue = (date: Date): number =>
  Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());

export const examSubjectInputSchema = z
  .object({
    subject: objectIdSchema,
    totalMarks: z.coerce
      .number()
      .min(1, "Total marks must be at least 1")
      .max(1000, "Total marks cannot exceed 1000"),
    passMarks: z.coerce
      .number()
      .min(0, "Pass marks cannot be negative")
      .max(1000, "Pass marks cannot exceed 1000"),
    durationMinutes: z.coerce
      .number()
      .int("Duration must be a whole number of minutes")
      .min(15, "Duration must be at least 15 minutes")
      .max(600, "Duration cannot exceed 600 minutes")
      .optional(),
    examDate: z.coerce.date().optional(),
  })
  .refine((data) => data.passMarks <= data.totalMarks, {
    message: "Pass marks cannot exceed total marks",
    path: ["passMarks"],
  });

export const createExamSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Exam title must be at least 3 characters")
      .max(150, "Exam title cannot exceed 150 characters"),
    examType: z.enum(EXAM_TYPES).default("final"),
    department: objectIdSchema,
    academicSession: objectIdSchema,
    semester: z.coerce
      .number()
      .int()
      .min(1)
      .max(8)
      .transform((v) => v as Semester),
    durationMinutes: z.coerce
      .number()
      .int("Duration must be a whole number of minutes")
      .min(15, "Duration must be at least 15 minutes")
      .max(600, "Duration cannot exceed 600 minutes")
      .optional(),
    startDate: z.coerce.date(),
    endDate: z.coerce.date(),
    subjects: z
      .array(examSubjectInputSchema)
      .min(1, "At least one exam subject is required"),
  })
  .refine((data) => data.endDate >= data.startDate, {
    message: "Exam end date must be on or after start date",
    path: ["endDate"],
  })
  .refine(
    (data) => {
      const ids = data.subjects.map((item) => item.subject);
      return new Set(ids).size === ids.length;
    },
    {
      message: "Duplicate subjects are not allowed in an exam",
      path: ["subjects"],
    }
  )
  .refine(
    (data) =>
      data.durationMinutes !== undefined ||
      data.subjects.every((item) => item.durationMinutes !== undefined),
    {
      message:
        "Provide exam durationMinutes or durationMinutes for each subject",
      path: ["durationMinutes"],
    }
  )
  .refine(
    (data) => {
      const startDay = toUtcDayValue(data.startDate);
      const endDay = toUtcDayValue(data.endDate);
      return data.subjects.every((item) => {
        if (!item.examDate) return true;
        const day = toUtcDayValue(item.examDate);
        return day >= startDay && day <= endDay;
      });
    },
    {
      message: "Subject examDate must fall within exam startDate and endDate",
      path: ["subjects"],
    }
  );

export const updateExamSchema = z.object({
  title: z.string().trim().min(3).max(150).optional(),
  examType: z.enum(EXAM_TYPES).optional(),
  department: objectIdSchema.optional(),
  academicSession: objectIdSchema.optional(),
  semester: z.coerce
    .number()
    .int()
    .min(1)
    .max(8)
    .transform((v) => v as Semester)
    .optional(),
  durationMinutes: z.coerce.number().int().min(15).max(600).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  subjects: z.array(examSubjectInputSchema).min(1).optional(),
});

export const examStatusSchema = z.object({
  isActive: z.boolean(),
});

export const listExamsQuerySchema = basePaginationQuerySchema.extend({
  department: optionalObjectIdQuerySchema,
  academicSession: optionalObjectIdQuerySchema,
  semester: optionalSemesterQuerySchema,
  examType: z.preprocess(emptyToUndefined, z.enum(EXAM_TYPES).optional()),
});

export type CreateExamInput = z.infer<typeof createExamSchema>;
export type UpdateExamInput = z.infer<typeof updateExamSchema>;
export type ExamSubjectInput = z.infer<typeof examSubjectInputSchema>;
