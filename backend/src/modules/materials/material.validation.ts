import { z } from "zod";
import { RESOURCE_TYPES } from "../../models/common";
import {
  basePaginationQuerySchema,
  objectIdSchema,
  optionalObjectIdQuerySchema,
} from "../../utils/pagination";

const emptyToUndefined = (val: unknown) =>
  typeof val === "string" && val.trim() === "" ? undefined : val;

export const createMaterialSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Material title must be at least 2 characters")
    .max(200, "Material title cannot exceed 200 characters"),
  description: z.string().trim().max(1000).optional(),
  resourceType: z.enum(RESOURCE_TYPES).default("note"),
  subject: objectIdSchema,
  academicSession: objectIdSchema,
});

export const updateMaterialSchema = z.object({
  title: z.string().trim().min(2).max(200).optional(),
  description: z.string().trim().max(1000).optional(),
  resourceType: z.enum(RESOURCE_TYPES).optional(),
});

export const listMaterialsQuerySchema = basePaginationQuerySchema.extend({
  subject: optionalObjectIdQuerySchema,
  academicSession: optionalObjectIdQuerySchema,
  resourceType: z.preprocess(
    emptyToUndefined,
    z.enum(RESOURCE_TYPES).optional()
  ),
});

export type CreateMaterialInput = z.infer<typeof createMaterialSchema>;
export type UpdateMaterialInput = z.infer<typeof updateMaterialSchema>;
