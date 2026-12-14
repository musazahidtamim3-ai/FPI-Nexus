
import {
     ExamRecord,
     NoticeRecord,
     RoutineRecord,
     TeacherAssignmentRecord,
} from "./admin";

export type {
     ExamRecord as TeacherExam,
     NoticeRecord as TeacherNotice,
     RoutineRecord as TeacherRoutine,
     TeacherAssignmentRecord as TeacherSubject,
};

export interface TeacherAnalytics {
     summary: {
          totalResults: number;
          uniqueStudents: number;
          passedCount: number;
          failedCount: number;
          passRate: number;
          averagePercentage: number;
          averageGpa: number;
     };

     gradeDistribution: Record<string, number>;

     subjectPerformance: Array<{
          subjectId: string;
          subjectName: string;
          subjectCode: string;
          totalResults: number;
          averagePercentage: number;
          averageGpa: number;
          passRate: number;
          highestMarks: number;
          lowestMarks: number;
     }>;

     studentPerformance: Array<{
          studentId: string;
          studentCode: string;
          fullName: string;
          rollNumber: string;
          subjectsEvaluated: number;
          averagePercentage: number;
          averageGpa: number;
          passedCount: number;
          failedCount: number;
     }>;
}


export type AttendanceStatus = "present" | "absent" | "late";

export type TeacherResourceType =
     | "note"
     | "pdf"
     | "suggestion"
     | "assignment"
     | "other";

export interface TeacherStudent {
     _id: string;
     studentId: string;
     rollNumber: string;
     registrationNumber: string;
     semester: number;
     isActive: boolean;
     user: {
          _id: string;
          fullName: string;
          email: string;
          phone?: string;
          avatarUrl?: string;
          isActive: boolean;
     };
     department: {
          _id: string;
          name: string;
          code: string;
     };
     academicSession: {
          _id: string;
          name: string;
     };
}

export interface TeacherAttendanceRecord {
     _id: string;
     subject: {
          _id: string;
          name: string;
          code: string;
          semester: number;
     };
     department: {
          _id: string;
          name: string;
          code: string;
     };
     academicSession: {
          _id: string;
          name: string;
          isCurrent?: boolean;
     };
     semester: number;
     date: string;
     records: Array<{
          student: TeacherStudent;
          status: AttendanceStatus;
          remarks?: string;
     }>;
     isActive: boolean;
     createdAt: string;
}

export interface TeacherMaterialRecord {
     _id: string;
     title: string;
     description?: string;
     resourceType: TeacherResourceType;
     subject: {
          _id: string;
          name: string;
          code: string;
          semester: number;
     };
     department: {
          _id: string;
          name: string;
          code: string;
     };
     academicSession: {
          _id: string;
          name: string;
     };
     semester: number;
     fileUrl: string;
     fileName: string;
     fileSize: number;
     mimeType: string;
     uploadedBy: {
          _id: string;
          teacherId: string;
          designation: string;
          user: {
               _id: string;
               fullName: string;
               email: string;
          };
     };
     isActive: boolean;
     createdAt: string;
}

export interface TeacherResultRecord {
     _id: string;
     exam: {
          _id: string;
          title: string;
          examType: string;
          startDate: string;
          endDate: string;
     };
     subject: {
          _id: string;
          name: string;
          code: string;
          semester: number;
          credits?: number;
     };
     student: TeacherStudent;
     department: {
          _id: string;
          name: string;
          code: string;
     };
     academicSession: {
          _id: string;
          name: string;
     };
     semester: number;
     obtainedMarks: number;
     totalMarks: number;
     percentage: number;
     grade: string;
     gradePoint: number;
     isPassed: boolean;
     remarks?: string;
     isPublished: boolean;
     publishedAt?: string;
     isActive: boolean;
     createdAt: string;
}
export interface TeacherSubjectRecord {
     _id: string;
     subject: {
          _id: string;
          name: string;
          code: string;
          semester: number;
          credits?: number;
          description?: string;
          isActive: boolean;
     };
     department: {
          _id: string;
          name: string;
          code: string;
     };
     academicSession: {
          _id: string;
          name: string;
          startDate?: string;
          endDate?: string;
          isCurrent?: boolean;
     };
     semester: number;
}
