import { AuthUser, UserRole } from "./index";

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface DepartmentRecord {
  _id: string;
  name: string;
  code: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
}

export interface AcademicSessionRecord {
  _id: string;
  name: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface SubjectRecord {
  _id: string;
  name: string;
  code: string;
  department: { _id: string; name: string; code: string; isActive?: boolean };
  semester: number;
  credits: number;
  description?: string;
  isActive: boolean;
  createdAt: string;
}

export interface StudentRecord {
  _id: string;
  studentId: string;
  rollNumber: string;
  registrationNumber: string;
  semester: number;
  guardianName?: string;
  guardianPhone?: string;
  address?: string;
  isActive: boolean;
  user: {
    _id: string;
    fullName: string;
    email: string;
    phone?: string;
    isActive: boolean;
  };
  department: { _id: string; name: string; code: string };
  academicSession: { _id: string; name: string; isCurrent?: boolean };
  createdAt: string;
}

export interface TeacherRecord {
  _id: string;
  teacherId: string;
  employeeId: string;
  designation: string;
  qualification?: string;
  joiningDate?: string;
  isActive: boolean;
  user: {
    _id: string;
    fullName: string;
    email: string;
    phone?: string;
    isActive: boolean;
  };
  department: { _id: string; name: string; code: string };
  createdAt: string;
}

export interface TeacherAssignmentRecord {
  _id: string;
  teacher: {
    _id: string;
    teacherId: string;
    designation: string;
    user: { _id: string; fullName: string; email: string };
  };
  subject: { _id: string; name: string; code: string; semester: number };
  department: { _id: string; name: string; code: string };
  academicSession: { _id: string; name: string; isCurrent?: boolean };
  semester: number;
  isActive: boolean;
  createdAt: string;
}

export interface RoutineRecord {
  _id: string;
  department: { _id: string; name: string; code: string };
  academicSession: { _id: string; name: string; isCurrent?: boolean };
  semester: number;
  subject: { _id: string; name: string; code: string };
  teacher: {
    _id: string;
    teacherId: string;
    user: { _id: string; fullName: string; email: string };
  };
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  room: string;
  isActive: boolean;
  createdAt: string;
}

export interface NoticeRecord {
  _id: string;
  title: string;
  content: string;
  targetRoles: UserRole[];
  department?: { _id: string; name: string; code: string };
  semester?: number;
  academicSession?: { _id: string; name: string };
  isPublished: boolean;
  publishedAt?: string;
  expiresAt?: string;
  isActive: boolean;
  createdAt: string;
}

export interface ExamSubjectItem {
  subject: { _id: string; name: string; code: string; semester?: number } | string;
  totalMarks: number;
  passMarks: number;
  durationMinutes?: number;
  examDate?: string;
}

export interface ExamRecord {
  _id: string;
  title: string;
  examType: "class_test" | "mid_term" | "final" | "practical" | "other";
  department: { _id: string; name: string; code: string };
  academicSession: { _id: string; name: string; isCurrent?: boolean };
  semester: number;
  durationMinutes?: number;
  subjects: ExamSubjectItem[];
  startDate: string;
  endDate: string;
  isActive: boolean;
  createdAt: string;
}

export interface AttendanceAnalyticsData {
  summary: {
    totalSessions: number;
    totalMarks: number;
    presentCount: number;
    lateCount: number;
    absentCount: number;
    attendanceRate: number;
  };
  dailyTrend: Array<{
    date: string;
    present: number;
    late: number;
    absent: number;
    total: number;
    attendanceRate: number;
  }>;
  departmentBreakdown: Array<{
    departmentId: string;
    code: string;
    name: string;
    totalMarks: number;
    attendanceRate: number;
  }>;
  subjectBreakdown: Array<{
    subjectId: string;
    code: string;
    name: string;
    semester: number;
    sessions: number;
    present: number;
    late: number;
    absent: number;
    total: number;
    attendanceRate: number;
  }>;
}

export interface PerformanceAnalyticsData {
  summary: {
    totalResults: number;
    uniqueStudents: number;
    passedCount: number;
    failedCount: number;
    passRate: number;
    averagePercentage: number;
    averageGpa: number;
  };
  gradeDistribution: Array<{ grade: string; count: number }>;
  departmentBreakdown: Array<{
    departmentId: string;
    code: string;
    name: string;
    totalResults: number;
    averagePercentage: number;
    averageGpa: number;
    passRate: number;
  }>;
  subjectBreakdown: Array<{
    subjectId: string;
    code: string;
    name: string;
    semester: number;
    totalResults: number;
    averagePercentage: number;
    averageGpa: number;
    passRate: number;
    highestMarks: number;
    lowestMarks: number;
  }>;
}

export interface AdminOverviewData {
  counts: {
    totalStudents: number;
    activeStudents: number;
    totalTeachers: number;
    activeTeachers: number;
    totalDepartments: number;
    activeDepartments: number;
    totalSubjects: number;
    activeSubjects: number;
    totalExams: number;
    totalRoutines: number;
    totalUsers: number;
    activeUsers: number;
  };
  currentSession: {
    _id: string;
    name: string;
    startDate: string;
    endDate: string;
  } | null;
  attendance: AttendanceAnalyticsData;
  performance: PerformanceAnalyticsData;
  recentNotices: NoticeRecord[];
  recentActivities: Array<{
    id: string;
    type: string;
    title: string;
    subtitle: string;
    timestamp: string;
  }>;
}

export type UserRecord = AuthUser;
