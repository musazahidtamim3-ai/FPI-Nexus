import { z } from "zod";
import {
  basePaginationQuerySchema,
  objectIdSchema,
  optionalObjectIdQuerySchema,
} from "../../utils/pagination";

export const createResultSchema = z.object({
  exam: objectIdSchema,
  subject: objectIdSchema,
  student: objectIdSchema,
  obtainedMarks: z.coerce
    .number()
    .min(0, "Obtained marks cannot be negative"),
  remarks: z.string().trim().max(200).optional(),
});

export const bulkCreateResultsSchema = z
  .object({
    exam: objectIdSchema,
    subject: objectIdSchema,
    entries: z
      .array(
        z.object({
          student: objectIdSchema,
          obtainedMarks: z.coerce
            .number()
            .min(0, "Obtained marks cannot be negative"),
          remarks: z.string().trim().max(200).optional(),
        })
      )
      .min(1, "At least one student result entry is required"),
  })
  .refine(
    (data) => {
      const ids = data.entries.map((entry) => entry.student);
      return new Set(ids).size === ids.length;
    },
    {
      message: "Duplicate student entries are not allowed",
      path: ["entries"],
    }
  );

export const updateResultSchema = z.object({
  obtainedMarks: z.coerce
    .number()
    .min(0, "Obtained marks cannot be negative")
    .optional(),
  remarks: z.string().trim().max(200).optional(),
});

export const listResultsQuerySchema = basePaginationQuerySchema.extend({
  exam: optionalObjectIdQuerySchema,
  subject: optionalObjectIdQuerySchema,
  academicSession: optionalObjectIdQuerySchema,
  student: optionalObjectIdQuerySchema,
});

export type CreateResultInput = z.infer<typeof createResultSchema>;
export type BulkCreateResultsInput = z.infer<typeof bulkCreateResultsSchema>;
export type UpdateResultInput = z.infer<typeof updateResultSchema>;
