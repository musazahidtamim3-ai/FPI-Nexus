
import { apiFetch } from "@/lib/api";

export interface StudentProfile {
     _id: string;
     studentId: string;
     rollNumber: string;
     registrationNumber: string;
     semester: number;
     guardianName?: string;
     guardianPhone?: string;
     address?: string;
     isActive: boolean;
     user?: {
          fullName?: string;
          email?: string;
          phone?: string;
          avatarUrl?: string;
     };
     department?: {
          name?: string;
          code?: string;
     };
     academicSession?: {
          name?: string;
          startDate?: string;
          endDate?: string;
          isCurrent?: boolean;
     };
}

export interface StudentExam {
     _id: string;
     title: string;
     examType: string;
     semester: number;
     startDate: string;
     endDate: string;
     durationMinutes?: number;
     subjects: {
          subject?: {
               name?: string;
               code?: string;
               semester?: number;
          };
          totalMarks: number;
          passMarks: number;
          durationMinutes?: number;
          examDate?: string;
     }[];
     department?: { name?: string; code?: string };
     academicSession?: { name?: string; isCurrent?: boolean };
}

export interface StudentResult {
     _id: string;
     obtainedMarks: number;
     totalMarks: number;
     percentage: number;
     grade: string;
     gradePoint: number;
     isPassed: boolean;
     remarks?: string;
     publishedAt: string;
     semester: number;
     subject?: {
          name?: string;
          code?: string;
     };
     exam?: {
          title?: string;
          examType?: string;
          startDate?: string;
          endDate?: string;
     };
}

export interface StudentNotice {
     _id: string;
     title: string;
     content: string;
     targetRoles: string[];
     semester?: number;
     isPublished: boolean;
     publishedAt?: string;
     expiresAt?: string;
     department?: { name?: string; code?: string };
     academicSession?: { name?: string };
}

export interface StudentRoutine {
     _id: string;
     dayOfWeek: string;
     startTime: string;
     endTime: string;
     room?: string;
     subject?: {
          name?: string;
          code?: string;
          semester?: number;
     };
     teacher?: {
          teacherId?: string;
          designation?: string;
          user?: { fullName?: string };
     };
}

export interface StudentAttendance {
     _id: string;
     date: string;
     subject?: {
          name?: string;
          code?: string;
     };
     records: {
          student: string;
          status: "present" | "absent" | "late";
          remarks?: string;
     }[];
}

export interface StudentMaterial {
     _id: string;
     title: string;
     description?: string;
     resourceType: string;
     fileUrl: string;
     fileName: string;
     fileSize?: number;
     mimeType?: string;
     createdAt: string;
     subject?: {
          name?: string;
          code?: string;
     };
     uploadedBy?: {
          user?: { fullName?: string };
     };
}

export interface StudentNotice {
     _id: string;
     title: string;
     content?: string;
     publishedAt?: string;
}

export interface StudentOverview {
     student: {
          semester: number;
          department: unknown;
          academicSession: unknown;
     };
     attendance: {
          total: number;
          present: number;
          absent: number;
          late: number;
          attendanceRate: number;
     };
     performance: {
          totalResults: number;
          averagePercentage: number;
          averageGpa: number;
          passed: number;
          failed: number;
     };
     upcomingExams: StudentExam[];
     routine: StudentRoutine[];
     recentNotices: StudentNotice[];
}

export interface StudentListResponse<T> {
     items: T[];
     meta?: {
          page?: number;
          limit?: number;
          total?: number;
          totalPages?: number;
     };
}

export interface StudentListParams {
     page?: number;
     limit?: number;
     sort?: "asc" | "desc";
     subject?: string;
     exam?: string;
     startDate?: string;
     endDate?: string;
     resourceType?: string;
     dayOfWeek?: string;
}

function buildQuery(params: StudentListParams = {}) {
     const query = new URLSearchParams();

     Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined && value !== "") {
               query.set(key, String(value));
          }
     });

     const result = query.toString();
     return result ? `?${result}` : "";
}

export const studentService = {
     getOverview: async () => {
          const response = await apiFetch<StudentOverview>("/student/overview");
          return response.data;
     },

     getProfile: async () => {
          const response = await apiFetch<StudentProfile>("/student/profile");
          return response.data;
     },

     getRoutine: async (params?: StudentListParams) => {
          const response = await apiFetch<StudentRoutine[]>(
               `/student/routine${buildQuery(params)}`
          );
          return response.data;
     },

     getAttendance: async (params?: StudentListParams) => {
          const response = await apiFetch<StudentAttendance[]>(
               `/student/attendance${buildQuery(params)}`
          );
          return response.data;
     },

     getMaterials: async (params?: StudentListParams) => {
          const response = await apiFetch<StudentMaterial[]>(
               `/student/materials${buildQuery(params)}`
          );
          return response.data;
     },
     getExams: async (params?: StudentListParams) => {
          const response = await apiFetch<StudentExam[]>(
               `/student/exams${buildQuery(params)}`
          );
          return response.data;
     },

     getResults: async (params?: StudentListParams) => {
          const response = await apiFetch<StudentResult[]>(
               `/student/results${buildQuery(params)}`
          );
          return response.data;
     },

     getNotices: async (params?: StudentListParams) => {
          const response = await apiFetch<StudentNotice[]>(
               `/student/notices${buildQuery(params)}`
          );
          return response.data;
     },
};
