import {
     TeacherAttendanceRecord,
     TeacherMaterialRecord,
     TeacherResultRecord,
     TeacherStudent,
} from "@/types/teacher";

import { apiFetch } from "@/lib/api";
import { buildQueryString } from "@/services/admin.service";
import {
     ExamRecord,
     NoticeRecord,
     RoutineRecord,
     TeacherAssignmentRecord,
} from "@/types/admin";
import { TeacherAnalytics } from "@/types/teacher";

export const teacherApi = {
     getAttendanceHistory: (params: Record<string, unknown> = {}) =>
          apiFetch<TeacherAttendanceRecord[]>(
               `/teacher/attendance${buildQueryString(params)}`
          ),

     getAttendanceById: (id: string) =>
          apiFetch<TeacherAttendanceRecord>(`/teacher/attendance/${id}`),

     submitAttendance: (payload: {
          subject: string;
          academicSession: string;
          date: string;
          records: Array<{
               student: string;
               status: "present" | "absent" | "late";
               remarks?: string;
          }>;
     }) =>
          apiFetch<TeacherAttendanceRecord>("/teacher/attendance", {
               method: "POST",
               body: JSON.stringify(payload),
          }),

     getMaterials: (params: Record<string, unknown> = {}) =>
          apiFetch<TeacherMaterialRecord[]>(
               `/teacher/materials${buildQueryString(params)}`
          ),

     uploadMaterial: (formData: FormData) =>
          apiFetch<TeacherMaterialRecord>("/teacher/materials", {
               method: "POST",
               body: formData,
          }),

     updateMaterial: (
          id: string,
          payload: {
               title?: string;
               description?: string;
               resourceType?: string;
          }
     ) =>
          apiFetch<TeacherMaterialRecord>(`/teacher/materials/${id}`, {
               method: "PATCH",
               body: JSON.stringify(payload),
          }),

     deleteMaterial: (id: string) =>
          apiFetch<TeacherMaterialRecord>(`/teacher/materials/${id}`, {
               method: "DELETE",
          }),

     // Results
     getResults: (params: Record<string, unknown> = {}) =>
          apiFetch<TeacherResultRecord[]>(
               `/teacher/results${buildQueryString(params)}`
          ),

     publishResult: (payload: {
          exam: string;
          subject: string;
          student: string;
          obtainedMarks: number;
          remarks?: string;
     }) =>
          apiFetch<TeacherResultRecord>("/teacher/results", {
               method: "POST",
               body: JSON.stringify(payload),
          }),

     publishBulkResults: (payload: {
          exam: string;
          subject: string;
          entries: Array<{
               student: string;
               obtainedMarks: number;
               remarks?: string;
          }>;
     }) =>
          apiFetch<TeacherResultRecord[]>("/teacher/results/bulk", {
               method: "POST",
               body: JSON.stringify(payload),
          }),

     updateResult: (
          id: string,
          payload: {
               obtainedMarks?: number;
               remarks?: string;
          }
     ) =>
          apiFetch<TeacherResultRecord>(`/teacher/results/${id}`, {
               method: "PATCH",
               body: JSON.stringify(payload),
          }),

     getAssignedSubjects: (params: Record<string, unknown> = {}) =>
          apiFetch<TeacherAssignmentRecord[]>(
               `/teacher/subjects${buildQueryString(params)}`
          ),

     getSubjectStudents: (
          subjectId: string,
          params: Record<string, unknown> = {}
     ) =>
          apiFetch<TeacherStudent[]>(
               `/teacher/subjects/${subjectId}/students${buildQueryString(params)}`
          ),

     getRoutine: (params: Record<string, unknown> = {}) =>
          apiFetch<RoutineRecord[]>(
               `/teacher/routine${buildQueryString(params)}`
          ),

     getNotices: (params: Record<string, unknown> = {}) =>
          apiFetch<NoticeRecord[]>(
               `/teacher/notices${buildQueryString(params)}`
          ),

     getExams: (params: Record<string, unknown> = {}) =>
          apiFetch<ExamRecord[]>(
               `/teacher/exams${buildQueryString(params)}`
          ),

     getAnalytics: (params: Record<string, unknown> = {}) =>
          apiFetch<TeacherAnalytics>(
               `/teacher/analytics${buildQueryString(params)}`
          ),
};
