import {
  AcademicSession,
  Attendance,
  Department,
  Exam,
  Notice,
  Result,
  Routine,
  Student,
  Subject,
  Teacher,
  User,
} from "../../models";

const normalizeUtcDate = (date: Date): Date =>
  new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));

export const getAdminAttendanceAnalytics = async (
  query: Record<string, unknown> = {}
) => {
  const filter: Record<string, unknown> = { isActive: true };

  if (typeof query.department === "string" && query.department) {
    filter.department = query.department;
  }
  if (typeof query.academicSession === "string" && query.academicSession) {
    filter.academicSession = query.academicSession;
  }
  if (query.semester !== undefined && query.semester !== "") {
    filter.semester = Number(query.semester);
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

  const sheets = await Attendance.find(filter)
    .populate("department", "name code")
    .populate("subject", "name code semester")
    .sort({ date: 1 })
    .lean();

  let totalMarks = 0;
  let presentCount = 0;
  let lateCount = 0;
  let absentCount = 0;

  const dailyMap = new Map<
    string,
    { date: string; present: number; late: number; absent: number; total: number }
  >();
  const deptMap = new Map<
    string,
    { departmentId: string; code: string; name: string; attended: number; total: number }
  >();
  const subjectMap = new Map<
    string,
    {
      subjectId: string;
      code: string;
      name: string;
      semester: number;
      sessions: number;
      present: number;
      late: number;
      absent: number;
      total: number;
    }
  >();

  for (const sheet of sheets) {
    const dateKey = new Date(sheet.date).toISOString().slice(0, 10);
    const deptObj = sheet.department as unknown as {
      _id: { toString(): string };
      code: string;
      name: string;
    };
    const subObj = sheet.subject as unknown as {
      _id: { toString(): string };
      code: string;
      name: string;
      semester: number;
    };

    const dayEntry = dailyMap.get(dateKey) ?? {
      date: dateKey,
      present: 0,
      late: 0,
      absent: 0,
      total: 0,
    };

    const deptId = deptObj?._id?.toString() ?? "unknown";
    const deptEntry = deptMap.get(deptId) ?? {
      departmentId: deptId,
      code: deptObj?.code ?? "N/A",
      name: deptObj?.name ?? "Unknown",
      attended: 0,
      total: 0,
    };

    const subId = subObj?._id?.toString() ?? "unknown";
    const subEntry = subjectMap.get(subId) ?? {
      subjectId: subId,
      code: subObj?.code ?? "N/A",
      name: subObj?.name ?? "Unknown",
      semester: subObj?.semester ?? sheet.semester,
      sessions: 0,
      present: 0,
      late: 0,
      absent: 0,
      total: 0,
    };
    subEntry.sessions += 1;

    for (const rec of sheet.records) {
      totalMarks += 1;
      dayEntry.total += 1;
      deptEntry.total += 1;
      subEntry.total += 1;

      if (rec.status === "present") {
        presentCount += 1;
        dayEntry.present += 1;
        deptEntry.attended += 1;
        subEntry.present += 1;
      } else if (rec.status === "late") {
        lateCount += 1;
        dayEntry.late += 1;
        deptEntry.attended += 1;
        subEntry.late += 1;
      } else {
        absentCount += 1;
        dayEntry.absent += 1;
        subEntry.absent += 1;
      }
    }

    dailyMap.set(dateKey, dayEntry);
    deptMap.set(deptId, deptEntry);
    subjectMap.set(subId, subEntry);
  }

  const attendanceRate =
    totalMarks > 0
      ? Number((((presentCount + lateCount) / totalMarks) * 100).toFixed(2))
      : 0;

  return {
    summary: {
      totalSessions: sheets.length,
      totalMarks,
      presentCount,
      lateCount,
      absentCount,
      attendanceRate,
    },
    dailyTrend: Array.from(dailyMap.values()).map((d) => ({
      ...d,
      attendanceRate:
        d.total > 0
          ? Number((((d.present + d.late) / d.total) * 100).toFixed(2))
          : 0,
    })),
    departmentBreakdown: Array.from(deptMap.values()).map((d) => ({
      departmentId: d.departmentId,
      code: d.code,
      name: d.name,
      totalMarks: d.total,
      attendanceRate:
        d.total > 0 ? Number(((d.attended / d.total) * 100).toFixed(2)) : 0,
    })),
    subjectBreakdown: Array.from(subjectMap.values()).map((s) => ({
      ...s,
      attendanceRate:
        s.total > 0
          ? Number((((s.present + s.late) / s.total) * 100).toFixed(2))
          : 0,
    })),
  };
};

export const getAdminPerformanceAnalytics = async (
  query: Record<string, unknown> = {}
) => {
  const filter: Record<string, unknown> = {
    isActive: true,
    isPublished: true,
  };

  if (typeof query.department === "string" && query.department) {
    filter.department = query.department;
  }
  if (typeof query.academicSession === "string" && query.academicSession) {
    filter.academicSession = query.academicSession;
  }
  if (query.semester !== undefined && query.semester !== "") {
    filter.semester = Number(query.semester);
  }
  if (typeof query.exam === "string" && query.exam) {
    filter.exam = query.exam;
  }

  const results = await Result.find(filter)
    .populate("department", "name code")
    .populate("subject", "name code semester")
    .lean();

  const gradeOrder = ["A+", "A", "A-", "B+", "B", "B-", "C+", "C", "D", "F"];
  const gradeMap = new Map<string, number>(gradeOrder.map((g) => [g, 0]));

  const deptMap = new Map<
    string,
    {
      departmentId: string;
      code: string;
      name: string;
      count: number;
      passed: number;
      sumPct: number;
      sumGpa: number;
    }
  >();

  const subjectMap = new Map<
    string,
    {
      subjectId: string;
      code: string;
      name: string;
      semester: number;
      count: number;
      passed: number;
      sumPct: number;
      sumGpa: number;
      highestMarks: number;
      lowestMarks: number;
    }
  >();

  const studentSet = new Set<string>();
  let passedCount = 0;
  let sumPercentage = 0;
  let sumGpa = 0;

  for (const r of results) {
    studentSet.add(r.student.toString());
    const pct =
      r.percentage ?? Number(((r.obtainedMarks / r.totalMarks) * 100).toFixed(2));
    const grade = r.grade ?? (pct >= 40 ? "D" : "F");
    const gpa = r.gradePoint ?? 0;
    const passed = r.isPassed ?? grade !== "F";

    sumPercentage += pct;
    sumGpa += gpa;
    if (passed) passedCount += 1;
    gradeMap.set(grade, (gradeMap.get(grade) ?? 0) + 1);

    const deptObj = r.department as unknown as {
      _id: { toString(): string };
      code: string;
      name: string;
    };
    const deptId = deptObj?._id?.toString() ?? "unknown";
    const dEntry = deptMap.get(deptId) ?? {
      departmentId: deptId,
      code: deptObj?.code ?? "N/A",
      name: deptObj?.name ?? "Unknown",
      count: 0,
      passed: 0,
      sumPct: 0,
      sumGpa: 0,
    };
    dEntry.count += 1;
    dEntry.sumPct += pct;
    dEntry.sumGpa += gpa;
    if (passed) dEntry.passed += 1;
    deptMap.set(deptId, dEntry);

    const subObj = r.subject as unknown as {
      _id: { toString(): string };
      code: string;
      name: string;
      semester: number;
    };
    const subId = subObj?._id?.toString() ?? "unknown";
    const sEntry = subjectMap.get(subId) ?? {
      subjectId: subId,
      code: subObj?.code ?? "N/A",
      name: subObj?.name ?? "Unknown",
      semester: subObj?.semester ?? r.semester,
      count: 0,
      passed: 0,
      sumPct: 0,
      sumGpa: 0,
      highestMarks: r.obtainedMarks,
      lowestMarks: r.obtainedMarks,
    };
    sEntry.count += 1;
    sEntry.sumPct += pct;
    sEntry.sumGpa += gpa;
    if (passed) sEntry.passed += 1;
    sEntry.highestMarks = Math.max(sEntry.highestMarks, r.obtainedMarks);
    sEntry.lowestMarks = Math.min(sEntry.lowestMarks, r.obtainedMarks);
    subjectMap.set(subId, sEntry);
  }

  const totalResults = results.length;
  const failedCount = totalResults - passedCount;

  return {
    summary: {
      totalResults,
      uniqueStudents: studentSet.size,
      passedCount,
      failedCount,
      passRate:
        totalResults > 0
          ? Number(((passedCount / totalResults) * 100).toFixed(2))
          : 0,
      averagePercentage:
        totalResults > 0
          ? Number((sumPercentage / totalResults).toFixed(2))
          : 0,
      averageGpa:
        totalResults > 0 ? Number((sumGpa / totalResults).toFixed(2)) : 0,
    },
    gradeDistribution: gradeOrder.map((grade) => ({
      grade,
      count: gradeMap.get(grade) ?? 0,
    })),
    departmentBreakdown: Array.from(deptMap.values()).map((d) => ({
      departmentId: d.departmentId,
      code: d.code,
      name: d.name,
      totalResults: d.count,
      averagePercentage: Number((d.sumPct / d.count).toFixed(2)),
      averageGpa: Number((d.sumGpa / d.count).toFixed(2)),
      passRate: Number(((d.passed / d.count) * 100).toFixed(2)),
    })),
    subjectBreakdown: Array.from(subjectMap.values()).map((s) => ({
      subjectId: s.subjectId,
      code: s.code,
      name: s.name,
      semester: s.semester,
      totalResults: s.count,
      averagePercentage: Number((s.sumPct / s.count).toFixed(2)),
      averageGpa: Number((s.sumGpa / s.count).toFixed(2)),
      passRate: Number(((s.passed / s.count) * 100).toFixed(2)),
      highestMarks: s.highestMarks,
      lowestMarks: s.lowestMarks,
    })),
  };
};

export const getAdminOverviewAnalytics = async () => {
  const [
    totalStudents,
    activeStudents,
    totalTeachers,
    activeTeachers,
    totalDepartments,
    activeDepartments,
    totalSubjects,
    activeSubjects,
    totalExams,
    totalRoutines,
    totalUsers,
    activeUsers,
    currentSession,
    recentNotices,
    recentStudents,
    recentTeachers,
    recentExams,
    attendance,
    performance,
  ] = await Promise.all([
    Student.countDocuments(),
    Student.countDocuments({ isActive: true }),
    Teacher.countDocuments(),
    Teacher.countDocuments({ isActive: true }),
    Department.countDocuments(),
    Department.countDocuments({ isActive: true }),
    Subject.countDocuments(),
    Subject.countDocuments({ isActive: true }),
    Exam.countDocuments({ isActive: true }),
    Routine.countDocuments({ isActive: true }),
    User.countDocuments(),
    User.countDocuments({ isActive: true }),
    AcademicSession.findOne({ isCurrent: true, isActive: true })
      .select("name startDate endDate")
      .lean(),
    Notice.find({ isActive: true })
      .populate("department", "name code")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    Student.find()
      .populate("user", "fullName")
      .populate("department", "code")
      .sort({ createdAt: -1 })
      .limit(4)
      .lean(),
    Teacher.find()
      .populate("user", "fullName")
      .populate("department", "code")
      .sort({ createdAt: -1 })
      .limit(4)
      .lean(),
    Exam.find({ isActive: true })
      .populate("department", "code")
      .sort({ createdAt: -1 })
      .limit(4)
      .lean(),
    getAdminAttendanceAnalytics(),
    getAdminPerformanceAnalytics(),
  ]);

  const activities = [
    ...recentStudents.map((s) => {
      const userObj = s.user as unknown as { fullName?: string } | null;
      const deptObj = s.department as unknown as { code?: string } | null;
      return {
        id: `student-${s._id.toString()}`,
        type: "student",
        title: `Student enrolled: ${userObj?.fullName ?? s.studentId}`,
        subtitle: `${s.studentId} • ${deptObj?.code ?? ""} Sem ${s.semester}`,
        timestamp: s.createdAt,
      };
    }),
    ...recentTeachers.map((t) => {
      const userObj = t.user as unknown as { fullName?: string } | null;
      const deptObj = t.department as unknown as { code?: string } | null;
      return {
        id: `teacher-${t._id.toString()}`,
        type: "teacher",
        title: `Teacher onboarded: ${userObj?.fullName ?? t.teacherId}`,
        subtitle: `${t.teacherId} • ${deptObj?.code ?? ""} (${t.designation})`,
        timestamp: t.createdAt,
      };
    }),
    ...recentExams.map((e) => {
      const deptObj = e.department as unknown as { code?: string } | null;
      return {
        id: `exam-${e._id.toString()}`,
        type: "exam",
        title: `Exam scheduled: ${e.title}`,
        subtitle: `${deptObj?.code ?? ""} Sem ${e.semester}`,
        timestamp: e.createdAt,
      };
    }),
    ...recentNotices.map((n) => ({
      id: `notice-${n._id.toString()}`,
      type: "notice",
      title: `${n.isPublished ? "Notice published" : "Notice drafted"}: ${n.title}`,
      subtitle: `Audience: ${n.targetRoles.join(", ")}`,
      timestamp: n.createdAt,
    })),
  ]
    .sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    )
    .slice(0, 8);

  return {
    counts: {
      totalStudents,
      activeStudents,
      totalTeachers,
      activeTeachers,
      totalDepartments,
      activeDepartments,
      totalSubjects,
      activeSubjects,
      totalExams,
      totalRoutines,
      totalUsers,
      activeUsers,
    },
    currentSession,
    attendance,
    performance,
    recentNotices,
    recentActivities: activities,
  };
};
