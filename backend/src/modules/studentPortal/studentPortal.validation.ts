
import { z } from "zod";
import { DAYS_OF_WEEK, RESOURCE_TYPES } from "../../models/common";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid ID");

const dateString = z.string().date().optional();

export const studentListQuerySchema = z.object({
     page: z.coerce.number().int().min(1).optional(),
     limit: z.coerce.number().int().min(1).max(100).optional(),
     sort: z.enum(["asc", "desc"]).optional(),
     subject: objectId.optional(),
     exam: objectId.optional(),
     startDate: dateString,
     endDate: dateString,
     resourceType: z.enum(RESOURCE_TYPES).optional(),
     dayOfWeek: z.enum(DAYS_OF_WEEK).optional(),
     search: z.string().trim().max(100).optional(),
});
