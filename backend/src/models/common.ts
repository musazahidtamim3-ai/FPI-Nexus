export const USER_ROLES = ["admin", "teacher", "student"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
export type Semester = (typeof SEMESTERS)[number];

export const DAYS_OF_WEEK = [
  "Saturday",
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
] as const;
export type DayOfWeek = (typeof DAYS_OF_WEEK)[number];

export const ATTENDANCE_STATUSES = ["present", "absent", "late"] as const;
export type AttendanceStatus = (typeof ATTENDANCE_STATUSES)[number];

export const RESOURCE_TYPES = [
  "note",
  "pdf",
  "suggestion",
  "assignment",
  "other",
] as const;
export type ResourceType = (typeof RESOURCE_TYPES)[number];

export const EXAM_TYPES = [
  "class_test",
  "mid_term",
  "final",
  "practical",
  "other",
] as const;
export type ExamType = (typeof EXAM_TYPES)[number];

export const semesterFieldDefinition = {
  type: Number,
  required: [true, "Semester is required"] as [boolean, string],
  min: [1, "Semester must be between 1 and 9"] as [number, string],
  max: [9, "Semester must be between 1 and 9"] as [number, string],
  validate: {
    validator: Number.isInteger,
    message: "Semester must be an integer",
  },
};
