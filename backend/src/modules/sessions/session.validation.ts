import { z } from "zod";
import {
  basePaginationQuerySchema,
  optionalBooleanQuerySchema,
} from "../../utils/pagination";

export const createSessionSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Session name must be at least 3 characters")
      .max(50, "Session name cannot exceed 50 characters"),
    startDate: z.coerce.date(),
    endDate: z.coerce.date(),
    isCurrent: z.boolean().default(false),
  })
  .refine((data) => data.endDate > data.startDate, {
    message: "Session end date must be after start date",
    path: ["endDate"],
  });

export const updateSessionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Session name must be at least 3 characters")
    .max(50, "Session name cannot exceed 50 characters")
    .optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  isCurrent: z.boolean().optional(),
});

export const sessionStatusSchema = z.object({
  isActive: z.boolean(),
});

export const listSessionsQuerySchema = basePaginationQuerySchema.extend({
  isCurrent: optionalBooleanQuerySchema,
});

export type CreateSessionInput = z.infer<typeof createSessionSchema>;
export type UpdateSessionInput = z.infer<typeof updateSessionSchema>;
