import { UserRole } from "@/types";

export type NavIconKey =
  | "dashboard"
  | "students"
  | "teachers"
  | "departments"
  | "subjects"
  | "sessions"
  | "assignments"
  | "routines"
  | "exams"
  | "notices"
  | "attendance"
  | "materials"
  | "results"
  | "analytics"
  | "performance"
  | "users"
  | "settings"
  | "profile";

export interface RoleNavItem {
  label: string;
  href: string;
  icon: NavIconKey;
}

export const ROLE_NAV_ITEMS: Record<UserRole, RoleNavItem[]> = {
  admin: [
    { label: "Overview", href: "/admin", icon: "dashboard" },
    { label: "Students", href: "/admin/students", icon: "students" },
    { label: "Teachers", href: "/admin/teachers", icon: "teachers" },
    { label: "Departments", href: "/admin/departments", icon: "departments" },
    { label: "Subjects", href: "/admin/subjects", icon: "subjects" },
    { label: "Teacher Assignments", href: "/admin/assignments", icon: "assignments" },
    { label: "Academic Sessions", href: "/admin/sessions", icon: "sessions" },
    { label: "Routine", href: "/admin/routines", icon: "routines" },
    { label: "Notices", href: "/admin/notices", icon: "notices" },
    { label: "Exams", href: "/admin/exams", icon: "exams" },
    { label: "Attendance Analytics", href: "/admin/attendance", icon: "attendance" },
    { label: "Student Performance", href: "/admin/performance", icon: "performance" },
    { label: "User Management", href: "/admin/users", icon: "users" },
    { label: "Profile", href: "/admin/profile", icon: "profile" },
    { label: "Settings", href: "/admin/settings", icon: "settings" },
  ],
  teacher: [
    { label: "Dashboard", href: "/teacher", icon: "dashboard" },
    { label: "Assigned Subjects", href: "/teacher/subjects", icon: "subjects" },
    { label: "Attendance", href: "/teacher/attendance", icon: "attendance" },
    { label: "Study Materials", href: "/teacher/materials", icon: "materials" },
    { label: "Results", href: "/teacher/results", icon: "results" },
    { label: "Analytics", href: "/teacher/analytics", icon: "analytics" },
    { label: "Routine", href: "/teacher/routine", icon: "routines" },
    { label: "Notices", href: "/teacher/notices", icon: "notices" },
    { label: "My Profile", href: "/teacher/profile", icon: "profile" },
  ],
  student: [
    { label: "Dashboard", href: "/student", icon: "dashboard" },
    { label: "My Profile", href: "/student/profile", icon: "profile" },
    { label: "My Routine", href: "/student/routine", icon: "routines" },
    { label: "Attendance", href: "/student/attendance", icon: "attendance" },
    { label: "Study Materials", href: "/student/materials", icon: "materials" },
    { label: "Exams", href: "/student/exams", icon: "exams" },
    { label: "Results", href: "/student/results", icon: "results" },
    { label: "Notices", href: "/student/notices", icon: "notices" },
  ],
};
