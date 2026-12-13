
import {
     Attendance,
     Exam,
     Notice,
     Resource,
     Result,
     Routine,
     Student,
} from "../../models";
import { NotFoundError } from "../../utils/AppError";
import { buildPaginationMeta, parsePagination } from "../../utils/pagination";

const studentPopulate = [
     { path: "user", select: "fullName email phone avatarUrl role isActive lastLoginAt createdAt" },
     { path: "department", select: "name code" },
     { path: "academicSession", select: "name startDate endDate isCurrent" },
];

const routinePopulate = [
     { path: "subject", select: "name code semester credits" },
     { path: "teacher", select: "teacherId designation user", populate: { path: "user", select: "fullName email" } },
];

const materialPopulate = [
     { path: "subject", select: "name code semester" },
     { path: "uploadedBy", select: "teacherId designation user", populate: { path: "user", select: "fullName" } },
];

const examPopulate = [
     { path: "department", select: "name code" },
     { path: "academicSession", select: "name isCurrent" },
     { path: "subjects.subject", select: "name code semester credits" },
];

const resultPopulate = [
     { path: "exam", select: "title examType startDate endDate" },
     { path: "subject", select: "name code semester credits" },
];

const noticePopulate = [
     { path: "department", select: "name code" },
     { path: "academicSession", select: "name isCurrent" },
];

const resolveStudent = async (userId: string) => {
     const student = await Student.findOne({
          user: userId,
          isActive: true,
     });

     if (!student) {
          throw new NotFoundError("Student profile not found");
     }

     return student;
};

const getCohortFilter = (student: {
     department: unknown;
     academicSession: unknown;
     semester: number;
}) => ({
     department: student.department,
     academicSession: student.academicSession,
     semester: student.semester,
     isActive: true,
});

const paginateResult = async <T>(
     query: any,
     filter: Record<string, unknown>,
     page: number,
     limit: number,
     skip: number,
     sortDirection: number
) => {
     const [items, total] = await Promise.all([
          query.skip(skip).limit(limit).lean(),
          query.model.countDocuments(filter),
     ]);

     return {
          items,
          meta: buildPaginationMeta(total, page, limit),
     };
};

export const getStudentProfile = async (userId: string) => {
     const student = await resolveStudent(userId);

     return Student.findById(student._id)
          .populate(studentPopulate)
          .lean();
};

export const listStudentRoutine = async (
     userId: string,
     query: Record<string, unknown>
) => {
     const student = await resolveStudent(userId);
     const { page, limit, skip, sortDirection } = parsePagination(query);

     const filter: Record<string, unknown> = getCohortFilter(student);

     if (typeof query.dayOfWeek === "string") {
          filter.dayOfWeek = query.dayOfWeek;
     }

     if (typeof query.subject === "string") {
          filter.subject = query.subject;
     }

     const [items, total] = await Promise.all([
          Routine.find(filter)
               .populate(routinePopulate)
               .sort({ dayOfWeek: 1, startTime: 1 })
               .skip(skip)
               .limit(limit)
               .lean(),
          Routine.countDocuments(filter),
     ]);

     return { items, meta: buildPaginationMeta(total, page, limit) };
};

export const listStudentAttendance = async (
     userId: string,
     query: Record<string, unknown>
) => {
     const student = await resolveStudent(userId);
     const { page, limit, skip, sortDirection } = parsePagination(query);

     const filter: Record<string, unknown> = {
          ...getCohortFilter(student),
          "records.student": student._id,
     };

     if (typeof query.subject === "string") {
          filter.subject = query.subject;
     }

     if (query.startDate || query.endDate) {
          const dateFilter: Record<string, Date> = {};

          if (query.startDate) {
               dateFilter.$gte = new Date(String(query.startDate));
          }

          if (query.endDate) {
               dateFilter.$lte = new Date(String(query.endDate));
          }

          filter.date = dateFilter;
     }

     const [records, total] = await Promise.all([
          Attendance.find(filter)
               .populate("subject", "name code semester")
               .populate("teacher", "teacherId designation")
               .sort({ date: -1 })
               .skip(skip)
               .limit(limit)
               .lean(),
          Attendance.countDocuments(filter),
     ]);

     // Never expose the attendance records of other students.
     const items = records.map((record: any) => ({
          ...record,
          records: record.records.filter(
               (entry: any) =>
                    entry.student?.toString() === student._id.toString() ||
                    entry.student?._id?.toString() === student._id.toString()
          ),
     }));

     return { items, meta: buildPaginationMeta(total, page, limit) };
};

export const listStudentMaterials = async (
     userId: string,
     query: Record<string, unknown>
) => {
     const student = await resolveStudent(userId);
     const { page, limit, skip } = parsePagination(query);

     const filter: Record<string, unknown> = {
          ...getCohortFilter(student),
     };

     if (typeof query.subject === "string") {
          filter.subject = query.subject;
     }

     if (typeof query.resourceType === "string") {
          filter.resourceType = query.resourceType;
     }

     const [items, total] = await Promise.all([
          Resource.find(filter)
               .populate(materialPopulate)
               .sort({ createdAt: -1 })
               .skip(skip)
               .limit(limit)
               .lean(),
          Resource.countDocuments(filter),
     ]);

     return { items, meta: buildPaginationMeta(total, page, limit) };
};

export const listStudentExams = async (
     userId: string,
     query: Record<string, unknown>
) => {
     const student = await resolveStudent(userId);
     const { page, limit, skip } = parsePagination(query);

     const filter: Record<string, unknown> = {
          ...getCohortFilter(student),
          startDate: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
     };

     if (typeof query.exam === "string") {
          filter._id = query.exam;
     }

     const [items, total] = await Promise.all([
          Exam.find(filter)
               .populate(examPopulate)
               .sort({ startDate: 1 })
               .skip(skip)
               .limit(limit)
               .lean(),
          Exam.countDocuments(filter),
     ]);

     return { items, meta: buildPaginationMeta(total, page, limit) };
};

export const listStudentResults = async (
     userId: string,
     query: Record<string, unknown>
) => {
     const student = await resolveStudent(userId);
     const { page, limit, skip, sortDirection } = parsePagination(query);

     const filter: Record<string, unknown> = {
          student: student._id,
          isActive: true,
          isPublished: true,
     };

     if (typeof query.subject === "string") {
          filter.subject = query.subject;
     }

     if (typeof query.exam === "string") {
          filter.exam = query.exam;
     }

     const [items, total] = await Promise.all([
          Result.find(filter)
               .populate(resultPopulate)
               .sort({ publishedAt: -1 })
               .skip(skip)
               .limit(limit)
               .lean(),
          Result.countDocuments(filter),
     ]);

     return { items, meta: buildPaginationMeta(total, page, limit) };
};

export const listStudentNotices = async (
     userId: string,
     query: Record<string, unknown>
) => {
     const student = await resolveStudent(userId);
     const now = new Date();

     const filter: Record<string, unknown> = {
          isActive: true,
          isPublished: true,
          targetRoles: "student",
          $and: [
               {
                    $or: [
                         { department: null },
                         { department: student.department },
                    ],
               },
               {
                    $or: [
                         { semester: null },
                         { semester: student.semester },
                    ],
               },
               {
                    $or: [
                         { academicSession: null },
                         { academicSession: student.academicSession },
                    ],
               },
               {
                    $or: [
                         { expiresAt: null },
                         { expiresAt: { $gt: now } },
                    ],
               },
          ],
     };

     const { page, limit, skip } = parsePagination(query);

     const [items, total] = await Promise.all([
          Notice.find(filter)
               .populate(noticePopulate)
               .sort({ publishedAt: -1 })
               .skip(skip)
               .limit(limit)
               .lean(),
          Notice.countDocuments(filter),
     ]);

     return { items, meta: buildPaginationMeta(total, page, limit) };
};

export const getStudentOverview = async (userId: string) => {
     const student = await resolveStudent(userId);
     const cohort = getCohortFilter(student);
     const today = new Date();
     today.setHours(0, 0, 0, 0);

     const [attendance, results, upcomingExams, routine, notices] =
          await Promise.all([
               Attendance.find({
                    ...cohort,
                    "records.student": student._id,
               }).select("records"),

               Result.find({
                    student: student._id,
                    isActive: true,
                    isPublished: true,
               }).select("obtainedMarks totalMarks percentage grade gradePoint isPassed"),

               Exam.find({
                    ...cohort,
                    startDate: { $gte: today },
               })
                    .populate(examPopulate)
                    .sort({ startDate: 1 })
                    .limit(5)
                    .lean(),

               Routine.find(cohort)
                    .populate(routinePopulate)
                    .sort({ dayOfWeek: 1, startTime: 1 })
                    .limit(10)
                    .lean(),

               listStudentNotices(userId, { page: 1, limit: 5 }),
          ]);

     let present = 0;
     let absent = 0;
     let late = 0;

     for (const session of attendance) {
          const ownRecord = session.records.find(
               (record: any) =>
                    record.student.toString() === student._id.toString()
          );

          if (ownRecord?.status === "present") present++;
          if (ownRecord?.status === "absent") absent++;
          if (ownRecord?.status === "late") late++;
     }

     const totalAttendance = present + absent + late;
     const attendanceRate = totalAttendance
          ? Number((((present + late) / totalAttendance) * 100).toFixed(2))
          : 0;

     const totalResults = results.length;
     const averagePercentage = totalResults
          ? Number(
               (
                    results.reduce((sum, item) => sum + item.percentage, 0) /
                    totalResults
               ).toFixed(2)
          )
          : 0;

     const averageGpa = totalResults
          ? Number(
               (
                    results.reduce((sum, item) => sum + item.gradePoint, 0) /
                    totalResults
               ).toFixed(2)
          )
          : 0;

     return {
          student: {
               semester: student.semester,
               department: student.department,
               academicSession: student.academicSession,
          },
          attendance: {
               total: totalAttendance,
               present,
               absent,
               late,
               attendanceRate,
          },
          performance: {
               totalResults,
               averagePercentage,
               averageGpa,
               passed: results.filter((item) => item.isPassed).length,
               failed: results.filter((item) => !item.isPassed).length,
          },
          upcomingExams,
          routine,
          recentNotices: notices.items,
     };
};
