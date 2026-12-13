import { apiFetch } from "@/lib/api";
import { AuthSessionData, AuthUser, UserRole } from "@/types";
import {
  AcademicSessionRecord,
  AdminOverviewData,
  AttendanceAnalyticsData,
  DepartmentRecord,
  ExamRecord,
  NoticeRecord,
  PaginationMeta,
  PerformanceAnalyticsData,
  RoutineRecord,
  StudentRecord,
  SubjectRecord,
  TeacherAssignmentRecord,
  TeacherRecord,
  UserRecord,
} from "@/types/admin";

export function buildQueryString(params: Record<string, unknown>): string {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.set(key, String(value));
    }
  });
  const qs = searchParams.toString();
  return qs ? `?${qs}` : "";
}

export const adminApi = {
  // Analytics
  getOverview: () => apiFetch<AdminOverviewData>("/analytics/admin/overview"),
  getAttendanceAnalytics: (params: Record<string, unknown> = {}) =>
    apiFetch<AttendanceAnalyticsData>(
      `/analytics/admin/attendance${buildQueryString(params)}`
    ),
  getPerformanceAnalytics: (params: Record<string, unknown> = {}) =>
    apiFetch<PerformanceAnalyticsData>(
      `/analytics/admin/performance${buildQueryString(params)}`
    ),

  // Students
  listStudents: (params: Record<string, unknown> = {}) =>
    apiFetch<StudentRecord[]>(`/students${buildQueryString(params)}`) as Promise<{
      success: boolean;
      message: string;
      data: StudentRecord[];
      meta?: PaginationMeta;
    }>,
  createStudent: (body: Record<string, unknown>) =>
    apiFetch<StudentRecord>("/students", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  updateStudent: (id: string, body: Record<string, unknown>) =>
    apiFetch<StudentRecord>(`/students/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  setStudentStatus: (id: string, isActive: boolean) =>
    apiFetch<StudentRecord>(`/students/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ isActive }),
    }),

  // Teachers
  listTeachers: (params: Record<string, unknown> = {}) =>
    apiFetch<TeacherRecord[]>(`/teachers${buildQueryString(params)}`) as Promise<{
      success: boolean;
      message: string;
      data: TeacherRecord[];
      meta?: PaginationMeta;
    }>,
  createTeacher: (body: Record<string, unknown>) =>
    apiFetch<TeacherRecord>("/teachers", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  updateTeacher: (id: string, body: Record<string, unknown>) =>
    apiFetch<TeacherRecord>(`/teachers/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  setTeacherStatus: (id: string, isActive: boolean) =>
    apiFetch<TeacherRecord>(`/teachers/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ isActive }),
    }),

  // Departments
  listDepartments: (params: Record<string, unknown> = {}) =>
    apiFetch<DepartmentRecord[]>(
      `/departments${buildQueryString(params)}`
    ) as Promise<{
      success: boolean;
      message: string;
      data: DepartmentRecord[];
      meta?: PaginationMeta;
    }>,
  createDepartment: (body: Record<string, unknown>) =>
    apiFetch<DepartmentRecord>("/departments", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  updateDepartment: (id: string, body: Record<string, unknown>) =>
    apiFetch<DepartmentRecord>(`/departments/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  setDepartmentStatus: (id: string, isActive: boolean) =>
    apiFetch<DepartmentRecord>(`/departments/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ isActive }),
    }),

  // Subjects
  listSubjects: (params: Record<string, unknown> = {}) =>
    apiFetch<SubjectRecord[]>(`/subjects${buildQueryString(params)}`) as Promise<{
      success: boolean;
      message: string;
      data: SubjectRecord[];
      meta?: PaginationMeta;
    }>,
  createSubject: (body: Record<string, unknown>) =>
    apiFetch<SubjectRecord>("/subjects", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  updateSubject: (id: string, body: Record<string, unknown>) =>
    apiFetch<SubjectRecord>(`/subjects/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  setSubjectStatus: (id: string, isActive: boolean) =>
    apiFetch<SubjectRecord>(`/subjects/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ isActive }),
    }),

  // Academic Sessions
  listSessions: (params: Record<string, unknown> = {}) =>
    apiFetch<AcademicSessionRecord[]>(
      `/sessions${buildQueryString(params)}`
    ) as Promise<{
      success: boolean;
      message: string;
      data: AcademicSessionRecord[];
      meta?: PaginationMeta;
    }>,
  createSession: (body: Record<string, unknown>) =>
    apiFetch<AcademicSessionRecord>("/sessions", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  updateSession: (id: string, body: Record<string, unknown>) =>
    apiFetch<AcademicSessionRecord>(`/sessions/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  setCurrentSession: (id: string) =>
    apiFetch<AcademicSessionRecord>(`/sessions/${id}/set-current`, {
      method: "PATCH",
    }),
  setSessionStatus: (id: string, isActive: boolean) =>
    apiFetch<AcademicSessionRecord>(`/sessions/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ isActive }),
    }),

  // Teacher Assignments
  listAssignments: (params: Record<string, unknown> = {}) =>
    apiFetch<TeacherAssignmentRecord[]>(
      `/teacher-assignments${buildQueryString(params)}`
    ) as Promise<{
      success: boolean;
      message: string;
      data: TeacherAssignmentRecord[];
      meta?: PaginationMeta;
    }>,
  createAssignment: (body: Record<string, unknown>) =>
    apiFetch<TeacherAssignmentRecord>("/teacher-assignments", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  updateAssignment: (id: string, body: Record<string, unknown>) =>
    apiFetch<TeacherAssignmentRecord>(`/teacher-assignments/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  removeAssignment: (id: string) =>
    apiFetch<TeacherAssignmentRecord>(`/teacher-assignments/${id}`, {
      method: "DELETE",
    }),

  // Routines
  listRoutines: (params: Record<string, unknown> = {}) =>
    apiFetch<RoutineRecord[]>(`/routines${buildQueryString(params)}`) as Promise<{
      success: boolean;
      message: string;
      data: RoutineRecord[];
      meta?: PaginationMeta;
    }>,
  createRoutine: (body: Record<string, unknown>) =>
    apiFetch<RoutineRecord>("/routines", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  updateRoutine: (id: string, body: Record<string, unknown>) =>
    apiFetch<RoutineRecord>(`/routines/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  setRoutineStatus: (id: string, isActive: boolean) =>
    apiFetch<RoutineRecord>(`/routines/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ isActive }),
    }),

  // Notices
  listNotices: (params: Record<string, unknown> = {}) =>
    apiFetch<NoticeRecord[]>(`/notices${buildQueryString(params)}`) as Promise<{
      success: boolean;
      message: string;
      data: NoticeRecord[];
      meta?: PaginationMeta;
    }>,
  createNotice: (body: Record<string, unknown>) =>
    apiFetch<NoticeRecord>("/notices", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  updateNotice: (id: string, body: Record<string, unknown>) =>
    apiFetch<NoticeRecord>(`/notices/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  publishNotice: (id: string) =>
    apiFetch<NoticeRecord>(`/notices/${id}/publish`, { method: "PATCH" }),
  unpublishNotice: (id: string) =>
    apiFetch<NoticeRecord>(`/notices/${id}/unpublish`, { method: "PATCH" }),
  setNoticeStatus: (id: string, isActive: boolean) =>
    apiFetch<NoticeRecord>(`/notices/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ isActive }),
    }),

  // Exams
  listExams: (params: Record<string, unknown> = {}) =>
    apiFetch<ExamRecord[]>(`/exams${buildQueryString(params)}`) as Promise<{
      success: boolean;
      message: string;
      data: ExamRecord[];
      meta?: PaginationMeta;
    }>,
  createExam: (body: Record<string, unknown>) =>
    apiFetch<ExamRecord>("/exams", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  updateExam: (id: string, body: Record<string, unknown>) =>
    apiFetch<ExamRecord>(`/exams/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  setExamStatus: (id: string, isActive: boolean) =>
    apiFetch<ExamRecord>(`/exams/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ isActive }),
    }),

  // Users
  listUsers: (params: Record<string, unknown> = {}) =>
    apiFetch<UserRecord[]>(`/users${buildQueryString(params)}`) as Promise<{
      success: boolean;
      message: string;
      data: UserRecord[];
      meta?: PaginationMeta;
    }>,
  createUser: (body: Record<string, unknown>) =>
    apiFetch<UserRecord>("/users", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  updateUserRole: (id: string, role: UserRole) =>
    apiFetch<UserRecord>(`/users/${id}/role`, {
      method: "PATCH",
      body: JSON.stringify({ role }),
    }),
  updateUserStatus: (id: string, isActive: boolean) =>
    apiFetch<UserRecord>(`/users/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ isActive }),
    }),

  // Own Profile & Password
  updateProfile: (body: { fullName: string; phone?: string }) =>
    apiFetch<{ user: AuthUser }>("/auth/profile", {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  changePassword: (body: { currentPassword: string; newPassword: string }) =>
    apiFetch<AuthSessionData>("/auth/change-password", {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
};
