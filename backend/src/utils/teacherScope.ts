import {
  ITeacher,
  ITeacherAssignment,
  Student,
  Teacher,
  TeacherAssignment,
} from "../models";
import { Semester } from "../models/common";
import {
  BadRequestError,
  ForbiddenError,
  NotFoundError,
} from "../utils/AppError";

export const resolveAuthenticatedTeacher = async (
  userId: string
): Promise<ITeacher> => {
  const teacher = await Teacher.findOne({ user: userId });
  if (!teacher) {
    throw new NotFoundError("Teacher profile not found for this account");
  }
  if (!teacher.isActive) {
    throw new ForbiddenError("Your teacher profile has been deactivated");
  }
  return teacher;
};

export const ensureTeacherAssignedToSubject = async (
  teacherId: string,
  subjectId: string,
  academicSessionId?: string
): Promise<ITeacherAssignment> => {
  const filter: Record<string, unknown> = {
    teacher: teacherId,
    subject: subjectId,
    isActive: true,
  };

  if (academicSessionId) {
    filter.academicSession = academicSessionId;
  }

  const assignment = await TeacherAssignment.findOne(filter);
  if (!assignment) {
    throw new ForbiddenError(
      "Access denied: you are not assigned to this subject"
    );
  }

  return assignment;
};

export const getTeacherActiveAssignments = async (
  teacherId: string,
  academicSessionId?: string
): Promise<ITeacherAssignment[]> => {
  const filter: Record<string, unknown> = {
    teacher: teacherId,
    isActive: true,
  };
  if (academicSessionId) {
    filter.academicSession = academicSessionId;
  }
  return TeacherAssignment.find(filter);
};

export const validateStudentsCohortMembership = async (
  studentIds: string[],
  cohort: {
    departmentId: string;
    academicSessionId: string;
    semester: Semester;
  }
) => {
  const uniqueIds = Array.from(new Set(studentIds));
  const students = await Student.find({
    _id: { $in: uniqueIds },
  }).select("studentId department academicSession semester isActive");

  if (students.length !== uniqueIds.length) {
    throw new NotFoundError("One or more students were not found");
  }

  for (const student of students) {
    if (!student.isActive) {
      throw new BadRequestError(
        `Student ${student.studentId} is deactivated and cannot be included`
      );
    }
    if (
      student.department.toString() !== cohort.departmentId ||
      student.academicSession.toString() !== cohort.academicSessionId ||
      student.semester !== cohort.semester
    ) {
      throw new BadRequestError(
        `Student ${student.studentId} does not belong to the subject's department, session, or semester`
      );
    }
  }

  return students;
};
