import { FilterOption } from "@/components/ui";

export const SEMESTER_OPTIONS: FilterOption[] = [1, 2, 3, 4, 5, 6, 7, 8].map(
  (sem) => ({
    label: `Semester ${sem}`,
    value: String(sem),
  })
);

export const STATUS_FILTER_OPTIONS: FilterOption[] = [
  { label: "Active", value: "true" },
  { label: "Inactive", value: "false" },
];

export const DAYS_OF_WEEK_OPTIONS: FilterOption[] = [
  "Saturday",
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
].map((day) => ({ label: day, value: day }));

export const EXAM_TYPE_OPTIONS: FilterOption[] = [
  { label: "Class Test", value: "class_test" },
  { label: "Mid-Term", value: "mid_term" },
  { label: "Semester Final", value: "final" },
  { label: "Practical", value: "practical" },
  { label: "Other", value: "other" },
];

export const ROLE_OPTIONS: FilterOption[] = [
  { label: "Admin", value: "admin" },
  { label: "Teacher", value: "teacher" },
  { label: "Student", value: "student" },
];

export function formatDateShort(value?: string | Date | null): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function toDateInputValue(value?: string | Date | null): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}
