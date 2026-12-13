import { z } from "zod";
import { ATTENDANCE_STATUSES } from "../../models/common";
import {
  basePaginationQuerySchema,
  objectIdSchema,
  optionalObjectIdQuerySchema,
} from "../../utils/pagination";

const emptyToUndefined = (val: unknown) =>
  typeof val === "string" && val.trim() === "" ? undefined : val;

export const attendanceRecordInputSchema = z.object({
  student: objectIdSchema,
  status: z.enum(ATTENDANCE_STATUSES),
  remarks: z.string().trim().max(200).optional(),
});

export const submitAttendanceSchema = z
  .object({
    subject: objectIdSchema,
    academicSession: objectIdSchema,
    date: z.coerce.date(),
    records: z
      .array(attendanceRecordInputSchema)
      .min(1, "At least one student attendance record is required"),
  })
  .refine(
    (data) => {
      const ids = data.records.map((r) => r.student);
      return new Set(ids).size === ids.length;
    },
    {
      message: "Duplicate student entries are not allowed",
      path: ["records"],
    }
  );

export const listAttendanceQuerySchema = basePaginationQuerySchema.extend({
  subject: optionalObjectIdQuerySchema,
  academicSession: optionalObjectIdQuerySchema,
  startDate: z.preprocess(emptyToUndefined, z.coerce.date().optional()),
  endDate: z.preprocess(emptyToUndefined, z.coerce.date().optional()),
});

export type SubmitAttendanceInput = z.infer<typeof submitAttendanceSchema>;
