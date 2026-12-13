import { Attendance } from "../../models";
import { ConflictError, ForbiddenError, NotFoundError } from "../../utils/AppError";
import { buildPaginationMeta, parsePagination } from "../../utils/pagination";
import {
  ensureTeacherAssignedToSubject,
  getTeacherActiveAssignments,
  resolveAuthenticatedTeacher,
  validateStudentsCohortMembership,
} from "../../utils/teacherScope";
import { SubmitAttendanceInput } from "./attendance.validation";

const attendancePopulate = [
  { path: "subject", select: "name code semester" },
  { path: "department", select: "name code" },
  { path: "academicSession", select: "name isCurrent" },
  {
    path: "records.student",
    select: "studentId rollNumber registrationNumber user",
    populate: { path: "user", select: "fullName email" },
  },
];

const normalizeUtcDate = (date: Date): Date =>
  new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));

export const submitAttendance = async (
  userId: string,
  input: SubmitAttendanceInput
) => {
  const teacher = await resolveAuthenticatedTeacher(userId);
  const assignment = await ensureTeacherAssignedToSubject(
    teacher._id.toString(),
    input.subject,
    input.academicSession
  );

  await validateStudentsCohortMembership(
    input.records.map((r) => r.student),
    {
      departmentId: assignment.department.toString(),
      academicSessionId: assignment.academicSession.toString(),
      semester: assignment.semester,
    }
  );

  const normalizedDate = normalizeUtcDate(input.date);

  const existing = await Attendance.findOne({
    subject: input.subject,
    academicSession: input.academicSession,
    date: normalizedDate,
  });

  if (existing) {
    throw new ConflictError(
      "Attendance has already been submitted for this subject on the selected date"
    );
  }

  const attendance = await Attendance.create({
    subject: input.subject,
    teacher: teacher._id,
    department: assignment.department,
    academicSession: assignment.academicSession,
    semester: assignment.semester,
    date: normalizedDate,
    records: input.records,
  });

  return attendance.populate(attendancePopulate);
};

export const listTeacherAttendanceHistory = async (
  userId: string,
  query: Record<string, unknown>
) => {
  const teacher = await resolveAuthenticatedTeacher(userId);
  const { page, limit, skip, sortDirection } = parsePagination(query);
  const filter: Record<string, unknown> = { isActive: true };

  if (typeof query.subject === "string" && query.subject) {
    const academicSessionId =
      typeof query.academicSession === "string" && query.academicSession
        ? query.academicSession
        : undefined;

    await ensureTeacherAssignedToSubject(
      teacher._id.toString(),
      query.subject,
      academicSessionId
    );

    filter.subject = query.subject;
    if (academicSessionId) {
      filter.academicSession = academicSessionId;
    } else {
      const subjectAssignments = await getTeacherActiveAssignments(
        teacher._id.toString()
      );
      const allowedSessions = subjectAssignments
        .filter((a) => a.subject.toString() === query.subject)
        .map((a) => a.academicSession);
      filter.academicSession = { $in: allowedSessions };
    }
  } else {
    const assignments = await getTeacherActiveAssignments(
      teacher._id.toString(),
      typeof query.academicSession === "string" && query.academicSession
        ? query.academicSession
        : undefined
    );

    if (assignments.length === 0) {
      return {
        items: [],
        meta: buildPaginationMeta(0, page, limit),
      };
    }

    filter.$or = assignments.map((a) => ({
      subject: a.subject,
      academicSession: a.academicSession,
    }));
  }

  if (query.startDate || query.endDate) {
    const dateFilter: Record<string, Date> = {};
    if (query.startDate) {
      dateFilter.$gte = normalizeUtcDate(new Date(String(query.startDate)));
    }
    if (query.endDate) {
      dateFilter.$lte = normalizeUtcDate(new Date(String(query.endDate)));
    }
    filter.date = dateFilter;
  }

  const [items, total] = await Promise.all([
    Attendance.find(filter)
      .populate(attendancePopulate)
      .sort({ date: sortDirection, createdAt: sortDirection })
      .skip(skip)
      .limit(limit)
      .lean(),
    Attendance.countDocuments(filter),
  ]);

  return {
    items,
    meta: buildPaginationMeta(total, page, limit),
  };
};

export const getTeacherAttendanceById = async (
  userId: string,
  attendanceId: string
) => {
  const teacher = await resolveAuthenticatedTeacher(userId);
  const attendance = await Attendance.findById(attendanceId)
    .populate(attendancePopulate)
    .lean();

  if (!attendance || !attendance.isActive) {
    throw new NotFoundError("Attendance record not found");
  }

  const subjectId =
    typeof attendance.subject === "object" && "_id" in attendance.subject
      ? attendance.subject._id.toString()
      : String(attendance.subject);
  const sessionId =
    typeof attendance.academicSession === "object" &&
    "_id" in attendance.academicSession
      ? attendance.academicSession._id.toString()
      : String(attendance.academicSession);

  try {
    await ensureTeacherAssignedToSubject(
      teacher._id.toString(),
      subjectId,
      sessionId
    );
  } catch {
    throw new ForbiddenError(
      "Access denied: you are not assigned to this subject"
    );
  }

  return attendance;
};
