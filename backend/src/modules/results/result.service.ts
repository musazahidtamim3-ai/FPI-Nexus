import { Exam, Result } from "../../models";
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from "../../utils/AppError";
import { calculateGradeAndGpa } from "../../utils/grading";
import { buildPaginationMeta, parsePagination } from "../../utils/pagination";
import {
  ensureTeacherAssignedToSubject,
  getTeacherActiveAssignments,
  resolveAuthenticatedTeacher,
  validateStudentsCohortMembership,
} from "../../utils/teacherScope";
import {
  BulkCreateResultsInput,
  CreateResultInput,
  UpdateResultInput,
} from "./result.validation";

const resultPopulate = [
  { path: "exam", select: "title examType startDate endDate" },
  { path: "subject", select: "name code semester credits" },
  {
    path: "student",
    select: "studentId rollNumber registrationNumber user",
    populate: { path: "user", select: "fullName email" },
  },
  { path: "department", select: "name code" },
  { path: "academicSession", select: "name isCurrent" },
];

const resolveAuthorizedExamSubject = async (
  teacherId: string,
  examId: string,
  subjectId: string
) => {
  const exam = await Exam.findById(examId);
  if (!exam || !exam.isActive) {
    throw new NotFoundError("Active exam not found");
  }

  const examSubject = exam.subjects.find(
    (item) => item.subject.toString() === subjectId
  );
  if (!examSubject) {
    throw new BadRequestError(
      "The selected subject is not part of this examination"
    );
  }

  await ensureTeacherAssignedToSubject(
    teacherId,
    subjectId,
    exam.academicSession.toString()
  );

  return { exam, examSubject };
};

export const publishSingleResult = async (
  userId: string,
  input: CreateResultInput
) => {
  const teacher = await resolveAuthenticatedTeacher(userId);
  const { exam, examSubject } = await resolveAuthorizedExamSubject(
    teacher._id.toString(),
    input.exam,
    input.subject
  );

  if (input.obtainedMarks > examSubject.totalMarks) {
    throw new BadRequestError(
      `Obtained marks (${input.obtainedMarks}) cannot exceed exam total marks (${examSubject.totalMarks})`
    );
  }

  await validateStudentsCohortMembership([input.student], {
    departmentId: exam.department.toString(),
    academicSessionId: exam.academicSession.toString(),
    semester: exam.semester,
  });

  const existing = await Result.findOne({
    exam: exam._id,
    subject: input.subject,
    student: input.student,
  });
  if (existing) {
    throw new ConflictError(
      "Result has already been submitted for this student, exam, and subject"
    );
  }

  const evaluation = calculateGradeAndGpa(
    input.obtainedMarks,
    examSubject.totalMarks,
    examSubject.passMarks
  );

  const result = await Result.create({
    exam: exam._id,
    subject: input.subject,
    student: input.student,
    teacher: teacher._id,
    department: exam.department,
    academicSession: exam.academicSession,
    semester: exam.semester,
    obtainedMarks: input.obtainedMarks,
    totalMarks: examSubject.totalMarks,
    percentage: evaluation.percentage,
    grade: evaluation.grade,
    gradePoint: evaluation.gradePoint,
    isPassed: evaluation.isPassed,
    remarks: input.remarks,
    isPublished: true,
    publishedAt: new Date(),
  });

  return result.populate(resultPopulate);
};

export const publishBulkResults = async (
  userId: string,
  input: BulkCreateResultsInput
) => {
  const teacher = await resolveAuthenticatedTeacher(userId);
  const { exam, examSubject } = await resolveAuthorizedExamSubject(
    teacher._id.toString(),
    input.exam,
    input.subject
  );

  for (const entry of input.entries) {
    if (entry.obtainedMarks > examSubject.totalMarks) {
      throw new BadRequestError(
        `Obtained marks (${entry.obtainedMarks}) cannot exceed exam total marks (${examSubject.totalMarks})`
      );
    }
  }

  const studentIds = input.entries.map((entry) => entry.student);
  await validateStudentsCohortMembership(studentIds, {
    departmentId: exam.department.toString(),
    academicSessionId: exam.academicSession.toString(),
    semester: exam.semester,
  });

  const existing = await Result.find({
    exam: exam._id,
    subject: input.subject,
    student: { $in: studentIds },
  }).select("student");

  if (existing.length > 0) {
    throw new ConflictError(
      "Results already exist for one or more students in this exam and subject"
    );
  }

  const now = new Date();
  const docs = input.entries.map((entry) => {
    const evaluation = calculateGradeAndGpa(
      entry.obtainedMarks,
      examSubject.totalMarks,
      examSubject.passMarks
    );
    return {
      exam: exam._id,
      subject: input.subject,
      student: entry.student,
      teacher: teacher._id,
      department: exam.department,
      academicSession: exam.academicSession,
      semester: exam.semester,
      obtainedMarks: entry.obtainedMarks,
      totalMarks: examSubject.totalMarks,
      percentage: evaluation.percentage,
      grade: evaluation.grade,
      gradePoint: evaluation.gradePoint,
      isPassed: evaluation.isPassed,
      remarks: entry.remarks,
      isPublished: true,
      publishedAt: now,
    };
  });

  const inserted = await Result.insertMany(docs);
  const insertedIds = inserted.map((doc) => doc._id);
  return Result.find({ _id: { $in: insertedIds } })
    .populate(resultPopulate)
    .lean();
};

export const listTeacherResults = async (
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
      const assignments = await getTeacherActiveAssignments(teacher._id.toString());
      filter.academicSession = {
        $in: assignments
          .filter((a) => a.subject.toString() === query.subject)
          .map((a) => a.academicSession),
      };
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

  if (typeof query.exam === "string" && query.exam) {
    filter.exam = query.exam;
  }
  if (typeof query.student === "string" && query.student) {
    filter.student = query.student;
  }

  const [items, total] = await Promise.all([
    Result.find(filter)
      .populate(resultPopulate)
      .sort({ publishedAt: sortDirection, createdAt: sortDirection })
      .skip(skip)
      .limit(limit)
      .lean(),
    Result.countDocuments(filter),
  ]);

  return {
    items,
    meta: buildPaginationMeta(total, page, limit),
  };
};

export const updateTeacherResult = async (
  userId: string,
  resultId: string,
  input: UpdateResultInput
) => {
  if (input.obtainedMarks === undefined && input.remarks === undefined) {
    throw new BadRequestError("No update fields provided");
  }

  const teacher = await resolveAuthenticatedTeacher(userId);
  const result = await Result.findById(resultId);

  if (!result || !result.isActive) {
    throw new NotFoundError("Result not found");
  }

  if (result.teacher.toString() !== teacher._id.toString()) {
    throw new ForbiddenError(
      "Access denied: you can only modify results you submitted"
    );
  }

  const { examSubject } = await resolveAuthorizedExamSubject(
    teacher._id.toString(),
    result.exam.toString(),
    result.subject.toString()
  );

  const nextObtainedMarks =
    input.obtainedMarks !== undefined ? input.obtainedMarks : result.obtainedMarks;

  if (nextObtainedMarks > examSubject.totalMarks) {
    throw new BadRequestError(
      `Obtained marks (${nextObtainedMarks}) cannot exceed exam total marks (${examSubject.totalMarks})`
    );
  }

  const evaluation = calculateGradeAndGpa(
    nextObtainedMarks,
    examSubject.totalMarks,
    examSubject.passMarks
  );

  result.obtainedMarks = nextObtainedMarks;
  result.totalMarks = examSubject.totalMarks;
  result.percentage = evaluation.percentage;
  result.grade = evaluation.grade;
  result.gradePoint = evaluation.gradePoint;
  result.isPassed = evaluation.isPassed;
  if (input.remarks !== undefined) {
    result.remarks = input.remarks;
  }

  await result.save();
  return result.populate(resultPopulate);
};
