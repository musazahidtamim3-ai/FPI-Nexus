import {
  Exam,
  Notice,
  Result,
  Routine,
  Student,
  User,
} from "../../models";
import {
  buildPaginationMeta,
  escapeRegex,
  parsePagination,
} from "../../utils/pagination";
import {
  ensureTeacherAssignedToSubject,
  getTeacherActiveAssignments,
  resolveAuthenticatedTeacher,
} from "../../utils/teacherScope";
import {
  BadRequestError,
  ForbiddenError,
} from "../../utils/AppError";


export const getAssignedSubjects = async (
  userId: string,
  query: Record<string, unknown>
) => {
  const teacher = await resolveAuthenticatedTeacher(userId);
  const { page, limit, skip } = parsePagination(query);

  const filter: Record<string, unknown> = {
    teacher: teacher._id,
    isActive: true,
  };

  if (typeof query.academicSession === "string" && query.academicSession) {
    filter.academicSession = query.academicSession;
  }

  const routines = await Routine.find(filter)
    .populate("subject", "name code semester credits description isActive")
    .populate("department", "name code")
    .populate("academicSession", "name startDate endDate isCurrent")
    .lean();

  const subjectMap = new Map<string, any>();

  for (const routine of routines) {
    const subject = routine.subject as any;

    if (!subject?._id || !subject.isActive) continue;

    const subjectId = subject._id.toString();

    const key = [
      subjectId,
      routine.department._id.toString(),
      routine.academicSession._id.toString(),
      routine.semester,
    ].join(":");

    if (!subjectMap.has(key)) {
      subjectMap.set(key, {
        _id: subjectId,
        subject,
        department: routine.department,
        academicSession: routine.academicSession,
        semester: routine.semester,
      });
    }
  }

  const allSubjects = Array.from(subjectMap.values());
  const total = allSubjects.length;

  return {
    items: allSubjects.slice(skip, skip + limit),
    meta: buildPaginationMeta(total, page, limit),
  };
};


export const getAssignedSubjectStudents = async (
  userId: string,
  subjectId: string,
  query: Record<string, unknown>
) => {
  const teacher = await resolveAuthenticatedTeacher(userId);
  const { page, limit, skip } = parsePagination(query);

  const academicSessionId =
    typeof query.academicSession === "string" && query.academicSession
      ? query.academicSession
      : undefined;

  if (!academicSessionId) {
    throw new BadRequestError("Academic session is required");
  }

  // Verify teacher's subject assignment through Routine.
  const routines = await Routine.find({
    teacher: teacher._id,
    subject: subjectId,
    academicSession: academicSessionId,
    isActive: true,
  }).lean();

  if (routines.length === 0) {
    throw new ForbiddenError(
      "Access denied: you are not assigned to this subject"
    );
  }

  // Collect unique department + session + semester combinations.
  const cohortMap = new Map<string, {
    department: unknown;
    academicSession: unknown;
    semester: unknown;
  }>();

  for (const routine of routines) {
    const key = [
      routine.department.toString(),
      routine.academicSession.toString(),
      routine.semester,
    ].join(":");

    if (!cohortMap.has(key)) {
      cohortMap.set(key, {
        department: routine.department,
        academicSession: routine.academicSession,
        semester: routine.semester,
      });
    }
  }

  const filter: any = {
    isActive: true,
    $or: Array.from(cohortMap.values()),
  };

  const [items, total] = await Promise.all([
    Student.find(filter)
      .populate("user", "fullName email isActive")
      .populate("department", "name code")
      .populate("academicSession", "name isCurrent")
      .sort({ rollNumber: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Student.countDocuments(filter),
  ]);

  return {
    items,
    meta: buildPaginationMeta(total, page, limit),
  };
};


export const getTeacherOwnRoutine = async (
  userId: string,
  query: Record<string, unknown>
) => {
  const teacher = await resolveAuthenticatedTeacher(userId);
  const filter: Record<string, unknown> = {
    teacher: teacher._id,
    isActive: true,
  };

  if (typeof query.academicSession === "string" && query.academicSession) {
    filter.academicSession = query.academicSession;
  }
  if (typeof query.dayOfWeek === "string" && query.dayOfWeek) {
    filter.dayOfWeek = query.dayOfWeek;
  }

  return Routine.find(filter)
    .populate("subject", "name code semester credits")
    .populate("department", "name code")
    .populate("academicSession", "name isCurrent")
    .sort({ dayOfWeek: 1, startTime: 1 })
    .lean();
};

export const getTeacherRelevantNotices = async (
  userId: string,
  query: Record<string, unknown>
) => {
  const teacher = await resolveAuthenticatedTeacher(userId);
  const { page, limit, skip } = parsePagination(query);
  const now = new Date();

  const andConditions: Record<string, unknown>[] = [
    {
      $or: [
        { department: { $exists: false } },
        { department: null },
        { department: teacher.department },
      ],
    },
    {
      $or: [
        { expiresAt: { $exists: false } },
        { expiresAt: null },
        { expiresAt: { $gt: now } },
      ],
    },
  ];

  if (typeof query.academicSession === "string" && query.academicSession) {
    andConditions.push({
      $or: [
        { academicSession: { $exists: false } },
        { academicSession: null },
        { academicSession: query.academicSession },
      ],
    });
  }

  if (typeof query.search === "string" && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), "i");
    andConditions.push({
      $or: [{ title: regex }, { content: regex }],
    });
  }

  const filter: Record<string, unknown> = {
    isActive: true,
    isPublished: true,
    targetRoles: "teacher",
    $and: andConditions,
  };

  const [items, total] = await Promise.all([
    Notice.find(filter)
      .populate("department", "name code")
      .populate("academicSession", "name isCurrent")
      .populate("createdBy", "fullName email")
      .sort({ publishedAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Notice.countDocuments(filter),
  ]);

  return {
    items,
    meta: buildPaginationMeta(total, page, limit),
  };
};

export const getTeacherAssignedExams = async (
  userId: string,
  query: Record<string, unknown>
) => {
  const teacher = await resolveAuthenticatedTeacher(userId);
  const { page, limit, skip, sortDirection } = parsePagination(query);

  if (typeof query.subject === "string" && query.subject) {
    await ensureTeacherAssignedToSubject(
      teacher._id.toString(),
      query.subject,
      typeof query.academicSession === "string" && query.academicSession
        ? query.academicSession
        : undefined
    );
  }

  const assignments = await getTeacherActiveAssignments(
    teacher._id.toString(),
    typeof query.academicSession === "string" && query.academicSession
      ? query.academicSession
      : undefined
  );

  const filteredAssignments =
    typeof query.subject === "string" && query.subject
      ? assignments.filter((a) => a.subject.toString() === query.subject)
      : assignments;

  if (filteredAssignments.length === 0) {
    return {
      items: [],
      meta: buildPaginationMeta(0, page, limit),
    };
  }

  const filter: Record<string, unknown> = {
    isActive: true,
    $or: filteredAssignments.map((a) => ({
      department: a.department,
      academicSession: a.academicSession,
      semester: a.semester,
      "subjects.subject": a.subject,
    })),
  };

  if (typeof query.search === "string" && query.search.trim()) {
    filter.title = new RegExp(escapeRegex(query.search.trim()), "i");
  }

  const assignedSubjectSet = new Set(
    filteredAssignments.map((a) => `${a.academicSession.toString()}:${a.subject.toString()}`)
  );

  const [rawExams, total] = await Promise.all([
    Exam.find(filter)
      .populate("department", "name code")
      .populate("academicSession", "name isCurrent")
      .populate("subjects.subject", "name code semester credits")
      .sort({ startDate: sortDirection })
      .skip(skip)
      .limit(limit)
      .lean(),
    Exam.countDocuments(filter),
  ]);

  const items = rawExams.map((exam) => {
    const sessionId =
      typeof exam.academicSession === "object" && "_id" in exam.academicSession
        ? exam.academicSession._id.toString()
        : String(exam.academicSession);

    return {
      ...exam,
      subjects: exam.subjects.filter((entry) => {
        const subId =
          typeof entry.subject === "object" && "_id" in entry.subject
            ? entry.subject._id.toString()
            : String(entry.subject);
        return assignedSubjectSet.has(`${sessionId}:${subId}`);
      }),
    };
  });

  return {
    items,
    meta: buildPaginationMeta(total, page, limit),
  };
};

export const getTeacherPerformanceAnalytics = async (
  userId: string,
  query: Record<string, unknown>
) => {
  const teacher = await resolveAuthenticatedTeacher(userId);
  const academicSessionId =
    typeof query.academicSession === "string" && query.academicSession
      ? query.academicSession
      : undefined;

  if (typeof query.subject === "string" && query.subject) {
    await ensureTeacherAssignedToSubject(
      teacher._id.toString(),
      query.subject,
      academicSessionId
    );
  }

  const assignments = await getTeacherActiveAssignments(
    teacher._id.toString(),
    academicSessionId
  );

  const scopedAssignments =
    typeof query.subject === "string" && query.subject
      ? assignments.filter((a) => a.subject.toString() === query.subject)
      : assignments;

  const emptyAnalytics = {
    summary: {
      totalResults: 0,
      uniqueStudents: 0,
      passedCount: 0,
      failedCount: 0,
      passRate: 0,
      averagePercentage: 0,
      averageGpa: 0,
    },
    gradeDistribution: {
      "A+": 0,
      A: 0,
      "A-": 0,
      "B+": 0,
      B: 0,
      "B-": 0,
      "C+": 0,
      C: 0,
      D: 0,
      F: 0,
    },
    subjectPerformance: [],
    studentPerformance: [],
  };

  if (scopedAssignments.length === 0) {
    return emptyAnalytics;
  }

  const filter: Record<string, unknown> = {
    isActive: true,
    isPublished: true,
    $or: scopedAssignments.map((a) => ({
      subject: a.subject,
      academicSession: a.academicSession,
    })),
  };

  if (typeof query.exam === "string" && query.exam) {
    filter.exam = query.exam;
  }

  const results = await Result.find(filter)
    .populate("subject", "name code")
    .populate({
      path: "student",
      select: "studentId rollNumber user",
      populate: { path: "user", select: "fullName email" },
    })
    .lean();

  if (results.length === 0) {
    return emptyAnalytics;
  }

  const gradeDistribution: Record<string, number> = {
    ...emptyAnalytics.gradeDistribution,
  };

  let totalPercentage = 0;
  let totalGpa = 0;
  let passedCount = 0;
  const studentSet = new Set<string>();

  const subjectStatsMap = new Map<
    string,
    {
      subjectId: string;
      subjectName: string;
      subjectCode: string;
      totalResults: number;
      passedCount: number;
      sumPercentage: number;
      sumGpa: number;
      highestMarks: number;
      lowestMarks: number;
    }
  >();

  const studentStatsMap = new Map<
    string,
    {
      studentId: string;
      studentCode: string;
      fullName: string;
      rollNumber: string;
      subjectsEvaluated: number;
      sumPercentage: number;
      sumGpa: number;
      passedCount: number;
      failedCount: number;
    }
  >();

  for (const r of results) {
    const percentage =
      r.percentage ?? Number(((r.obtainedMarks / r.totalMarks) * 100).toFixed(2));
    const grade = r.grade ?? (percentage >= 40 ? "D" : "F");
    const gpa = r.gradePoint ?? 0;
    const passed = r.isPassed ?? grade !== "F";

    totalPercentage += percentage;
    totalGpa += gpa;
    if (passed) passedCount += 1;
    gradeDistribution[grade] = (gradeDistribution[grade] ?? 0) + 1;

    const subObj = r.subject as unknown as {
      _id: { toString(): string };
      name: string;
      code: string;
    };
    const subId = subObj._id.toString();
    const existingSub = subjectStatsMap.get(subId);
    if (!existingSub) {
      subjectStatsMap.set(subId, {
        subjectId: subId,
        subjectName: subObj.name,
        subjectCode: subObj.code,
        totalResults: 1,
        passedCount: passed ? 1 : 0,
        sumPercentage: percentage,
        sumGpa: gpa,
        highestMarks: r.obtainedMarks,
        lowestMarks: r.obtainedMarks,
      });
    } else {
      existingSub.totalResults += 1;
      existingSub.passedCount += passed ? 1 : 0;
      existingSub.sumPercentage += percentage;
      existingSub.sumGpa += gpa;
      existingSub.highestMarks = Math.max(
        existingSub.highestMarks,
        r.obtainedMarks
      );
      existingSub.lowestMarks = Math.min(
        existingSub.lowestMarks,
        r.obtainedMarks
      );
    }

    const stuObj = r.student as unknown as {
      _id: { toString(): string };
      studentId: string;
      rollNumber: string;
      user?: { fullName?: string };
    };
    const stuId = stuObj._id.toString();
    studentSet.add(stuId);

    const existingStu = studentStatsMap.get(stuId);
    if (!existingStu) {
      studentStatsMap.set(stuId, {
        studentId: stuId,
        studentCode: stuObj.studentId,
        fullName: stuObj.user?.fullName ?? "Unknown",
        rollNumber: stuObj.rollNumber,
        subjectsEvaluated: 1,
        sumPercentage: percentage,
        sumGpa: gpa,
        passedCount: passed ? 1 : 0,
        failedCount: passed ? 0 : 1,
      });
    } else {
      existingStu.subjectsEvaluated += 1;
      existingStu.sumPercentage += percentage;
      existingStu.sumGpa += gpa;
      existingStu.passedCount += passed ? 1 : 0;
      existingStu.failedCount += passed ? 0 : 1;
    }
  }

  const totalResults = results.length;
  const failedCount = totalResults - passedCount;

  return {
    summary: {
      totalResults,
      uniqueStudents: studentSet.size,
      passedCount,
      failedCount,
      passRate: Number(((passedCount / totalResults) * 100).toFixed(2)),
      averagePercentage: Number((totalPercentage / totalResults).toFixed(2)),
      averageGpa: Number((totalGpa / totalResults).toFixed(2)),
    },
    gradeDistribution,
    subjectPerformance: Array.from(subjectStatsMap.values()).map((item) => ({
      subjectId: item.subjectId,
      subjectName: item.subjectName,
      subjectCode: item.subjectCode,
      totalResults: item.totalResults,
      averagePercentage: Number(
        (item.sumPercentage / item.totalResults).toFixed(2)
      ),
      averageGpa: Number((item.sumGpa / item.totalResults).toFixed(2)),
      passRate: Number(
        ((item.passedCount / item.totalResults) * 100).toFixed(2)
      ),
      highestMarks: item.highestMarks,
      lowestMarks: item.lowestMarks,
    })),
    studentPerformance: Array.from(studentStatsMap.values()).map((item) => ({
      studentId: item.studentId,
      studentCode: item.studentCode,
      fullName: item.fullName,
      rollNumber: item.rollNumber,
      subjectsEvaluated: item.subjectsEvaluated,
      averagePercentage: Number(
        (item.sumPercentage / item.subjectsEvaluated).toFixed(2)
      ),
      averageGpa: Number((item.sumGpa / item.subjectsEvaluated).toFixed(2)),
      passedCount: item.passedCount,
      failedCount: item.failedCount,
    })),
  };
};
