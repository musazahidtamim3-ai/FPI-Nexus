import {
  AcademicSession,
  Department,
  Exam,
  Result,
  Subject,
} from "../../models";
import { Semester } from "../../models/common";
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from "../../utils/AppError";
import {
  buildPaginationMeta,
  escapeRegex,
  parseBooleanFilter,
  parsePagination,
} from "../../utils/pagination";
import {
  CreateExamInput,
  ExamSubjectInput,
  UpdateExamInput,
  toUtcDayValue,
} from "./exam.validation";

const examPopulate = [
  { path: "department", select: "name code isActive" },
  { path: "academicSession", select: "name startDate endDate isCurrent isActive" },
  { path: "subjects.subject", select: "name code semester credits isActive" },
  { path: "createdBy", select: "fullName email" },
];

const validateExamReferences = async (params: {
  departmentId: string;
  academicSessionId: string;
  semester: Semester;
  subjects: Array<{ subject: string }>;
}) => {
  const [department, session] = await Promise.all([
    Department.findById(params.departmentId),
    AcademicSession.findById(params.academicSessionId),
  ]);

  if (!department) throw new NotFoundError("Department not found");
  if (!department.isActive) {
    throw new BadRequestError("Selected department is deactivated");
  }

  if (!session) throw new NotFoundError("Academic session not found");
  if (!session.isActive) {
    throw new BadRequestError("Selected academic session is deactivated");
  }

  const subjectIds = params.subjects.map((item) => item.subject);
  if (new Set(subjectIds).size !== subjectIds.length) {
    throw new BadRequestError("Duplicate subjects are not allowed in an exam");
  }

  const foundSubjects = await Subject.find({ _id: { $in: subjectIds } });
  if (foundSubjects.length !== subjectIds.length) {
    throw new NotFoundError("One or more exam subjects were not found");
  }

  for (const subject of foundSubjects) {
    if (!subject.isActive) {
      throw new BadRequestError(
        `Subject "${subject.name}" (${subject.code}) is deactivated`
      );
    }
    if (subject.department.toString() !== params.departmentId) {
      throw new BadRequestError(
        `Subject "${subject.name}" does not belong to the selected department`
      );
    }
    if (subject.semester !== params.semester) {
      throw new BadRequestError(
        `Subject "${subject.name}" does not belong to semester ${params.semester}`
      );
    }
  }
};

const validateMergedExamSchedule = (params: {
  startDate: Date;
  endDate: Date;
  durationMinutes?: number;
  subjects: Array<{
    totalMarks: number;
    passMarks: number;
    durationMinutes?: number;
    examDate?: Date;
  }>;
}) => {
  if (params.endDate < params.startDate) {
    throw new BadRequestError("Exam end date must be on or after start date");
  }

  const hasDuration =
    params.durationMinutes !== undefined ||
    params.subjects.every((item) => item.durationMinutes !== undefined);
  if (!hasDuration) {
    throw new BadRequestError(
      "Provide exam durationMinutes or durationMinutes for each subject"
    );
  }

  const startDay = toUtcDayValue(params.startDate);
  const endDay = toUtcDayValue(params.endDate);

  for (const item of params.subjects) {
    if (item.passMarks > item.totalMarks) {
      throw new BadRequestError("Pass marks cannot exceed total marks");
    }
    if (item.examDate) {
      const day = toUtcDayValue(item.examDate);
      if (day < startDay || day > endDay) {
        throw new BadRequestError(
          "Subject examDate must fall within exam startDate and endDate"
        );
      }
    }
  }
};

export const createExam = async (
  input: CreateExamInput,
  createdByUserId: string
) => {
  await validateExamReferences({
    departmentId: input.department,
    academicSessionId: input.academicSession,
    semester: input.semester,
    subjects: input.subjects,
  });

  const duplicate = await Exam.findOne({
    title: { $regex: `^${escapeRegex(input.title)}$`, $options: "i" },
    department: input.department,
    academicSession: input.academicSession,
    semester: input.semester,
    isActive: true,
  });

  if (duplicate) {
    throw new ConflictError(
      "An active exam with this title already exists for the selected department, session, and semester"
    );
  }

  const normalizedSubjects = input.subjects.map((item) => ({
    ...item,
    durationMinutes: item.durationMinutes ?? input.durationMinutes,
  }));

  const exam = await Exam.create({
    title: input.title,
    examType: input.examType,
    department: input.department,
    academicSession: input.academicSession,
    semester: input.semester,
    durationMinutes: input.durationMinutes,
    subjects: normalizedSubjects,
    startDate: input.startDate,
    endDate: input.endDate,
    createdBy: createdByUserId,
  });

  return exam.populate(examPopulate);
};

export const listExams = async (query: Record<string, unknown>) => {
  const { page, limit, skip, sortDirection } = parsePagination(query);
  const filter: Record<string, unknown> = {};

  const isActive = parseBooleanFilter(query.isActive);
  if (isActive !== undefined) {
    filter.isActive = isActive;
  }

  if (typeof query.department === "string" && query.department) {
    filter.department = query.department;
  }
  if (typeof query.academicSession === "string" && query.academicSession) {
    filter.academicSession = query.academicSession;
  }
  if (query.semester !== undefined && query.semester !== "") {
    filter.semester = Number(query.semester);
  }
  if (typeof query.examType === "string" && query.examType) {
    filter.examType = query.examType;
  }

  if (typeof query.search === "string" && query.search.trim()) {
    filter.title = new RegExp(escapeRegex(query.search.trim()), "i");
  }

  const [items, total] = await Promise.all([
    Exam.find(filter)
      .populate(examPopulate)
      .sort({ startDate: sortDirection, createdAt: sortDirection })
      .skip(skip)
      .limit(limit)
      .lean(),
    Exam.countDocuments(filter),
  ]);

  return {
    items,
    meta: buildPaginationMeta(total, page, limit),
  };
};

export const getExamById = async (id: string) => {
  const exam = await Exam.findById(id).populate(examPopulate).lean();
  if (!exam) {
    throw new NotFoundError("Exam not found");
  }
  return exam;
};

export const updateExam = async (id: string, input: UpdateExamInput) => {
  const exam = await Exam.findById(id);
  if (!exam) {
    throw new NotFoundError("Exam not found");
  }

  if (!exam.isActive) {
    throw new BadRequestError("Cannot update a deactivated exam");
  }

  if (Object.keys(input).length === 0) {
    throw new BadRequestError("No update fields provided");
  }

  const nextTitle = input.title ?? exam.title;
  const nextDepartment = input.department ?? exam.department.toString();
  const nextSession =
    input.academicSession ?? exam.academicSession.toString();
  const nextSemester = input.semester ?? exam.semester;
  const nextDuration =
    input.durationMinutes !== undefined
      ? input.durationMinutes
      : exam.durationMinutes;
  const nextStartDate = input.startDate ?? exam.startDate;
  const nextEndDate = input.endDate ?? exam.endDate;
  const nextSubjects: ExamSubjectInput[] = input.subjects
    ? input.subjects.map((item) => ({
        ...item,
        durationMinutes: item.durationMinutes ?? nextDuration,
      }))
    : exam.subjects.map((item) => ({
        subject: item.subject.toString(),
        totalMarks: item.totalMarks,
        passMarks: item.passMarks,
        durationMinutes: item.durationMinutes ?? nextDuration,
        examDate: item.examDate,
      }));

  validateMergedExamSchedule({
    startDate: nextStartDate,
    endDate: nextEndDate,
    durationMinutes: nextDuration,
    subjects: nextSubjects,
  });

  await validateExamReferences({
    departmentId: nextDepartment,
    academicSessionId: nextSession,
    semester: nextSemester,
    subjects: nextSubjects,
  });

  const duplicate = await Exam.findOne({
    _id: { $ne: exam._id },
    title: { $regex: `^${escapeRegex(nextTitle)}$`, $options: "i" },
    department: nextDepartment,
    academicSession: nextSession,
    semester: nextSemester,
    isActive: true,
  });
  if (duplicate) {
    throw new ConflictError(
      "Another active exam with this title exists for the selected department, session, and semester"
    );
  }

  // Preserve integrity of any already recorded results for this exam
  const existingResults = await Result.find({
    exam: exam._id,
    isActive: true,
  }).select("subject obtainedMarks");

  if (existingResults.length > 0) {
    if (
      nextDepartment !== exam.department.toString() ||
      nextSession !== exam.academicSession.toString() ||
      nextSemester !== exam.semester
    ) {
      throw new BadRequestError(
        "Cannot change department, academic session, or semester of an exam that already has results"
      );
    }

    const nextSubjectMap = new Map(
      nextSubjects.map((item) => [item.subject, item])
    );

    for (const resDoc of existingResults) {
      const subId = resDoc.subject.toString();
      const updatedSubject = nextSubjectMap.get(subId);
      if (!updatedSubject) {
        throw new BadRequestError(
          "Cannot remove an exam subject that already has published results"
        );
      }
      if (updatedSubject.totalMarks < resDoc.obtainedMarks) {
        throw new BadRequestError(
          "Cannot reduce totalMarks below already recorded student obtainedMarks"
        );
      }
    }
  }

  exam.title = nextTitle;
  if (input.examType !== undefined) exam.examType = input.examType;
  exam.department = nextDepartment as unknown as typeof exam.department;
  exam.academicSession = nextSession as unknown as typeof exam.academicSession;
  exam.semester = nextSemester;
  exam.durationMinutes = nextDuration;
  exam.startDate = nextStartDate;
  exam.endDate = nextEndDate;
  exam.subjects = nextSubjects as unknown as typeof exam.subjects;

  await exam.save();
  return exam.populate(examPopulate);
};

export const setExamStatus = async (id: string, isActive: boolean) => {
  const exam = await Exam.findById(id);
  if (!exam) {
    throw new NotFoundError("Exam not found");
  }

  exam.isActive = isActive;
  exam.deactivatedAt = isActive ? undefined : new Date();
  await exam.save();

  return exam.populate(examPopulate);
};
