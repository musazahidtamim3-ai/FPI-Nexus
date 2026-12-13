import {
  AcademicSession,
  Department,
  Routine,
  Subject,
  Teacher,
} from "../../models";
import { DayOfWeek, Semester } from "../../models/common";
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
import { CreateRoutineInput, UpdateRoutineInput } from "./routine.validation";

const routinePopulate = [
  { path: "department", select: "name code isActive" },
  { path: "academicSession", select: "name isCurrent isActive" },
  { path: "subject", select: "name code semester credits isActive" },
  {
    path: "teacher",
    select: "teacherId employeeId designation isActive user",
    populate: { path: "user", select: "fullName email isActive" },
  },
  { path: "createdBy", select: "fullName email" },
];

const validateRoutineReferences = async (params: {
  departmentId: string;
  academicSessionId: string;
  semester: Semester;
  subjectId: string;
  teacherId: string;
}) => {
  const [department, session, subject, teacher] = await Promise.all([
    Department.findById(params.departmentId),
    AcademicSession.findById(params.academicSessionId),
    Subject.findById(params.subjectId),
    Teacher.findById(params.teacherId),
  ]);

  if (!department) throw new NotFoundError("Department not found");
  if (!department.isActive) {
    throw new BadRequestError("Selected department is deactivated");
  }

  if (!session) throw new NotFoundError("Academic session not found");
  if (!session.isActive) {
    throw new BadRequestError("Selected academic session is deactivated");
  }

  if (!subject) throw new NotFoundError("Subject not found");
  if (!subject.isActive) {
    throw new BadRequestError("Selected subject is deactivated");
  }

  if (subject.department.toString() !== params.departmentId) {
    throw new BadRequestError(
      "Subject does not belong to the selected department"
    );
  }
  if (subject.semester !== params.semester) {
    throw new BadRequestError(
      "Subject does not belong to the selected semester"
    );
  }

  if (!teacher) throw new NotFoundError("Teacher not found");
  if (!teacher.isActive) {
    throw new BadRequestError("Selected teacher is deactivated");
  }
};

const ensureNoTimeConflicts = async (params: {
  excludeId?: string;
  departmentId: string;
  academicSessionId: string;
  semester: Semester;
  teacherId: string;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
  room: string;
}) => {
  const baseFilter: Record<string, unknown> = {
    academicSession: params.academicSessionId,
    dayOfWeek: params.dayOfWeek,
    isActive: true,
    startTime: { $lt: params.endTime },
    endTime: { $gt: params.startTime },
  };

  if (params.excludeId) {
    baseFilter._id = { $ne: params.excludeId };
  }

  const [classConflict, teacherConflict, roomConflict] = await Promise.all([
    Routine.findOne({
      ...baseFilter,
      department: params.departmentId,
      semester: params.semester,
    }),
    Routine.findOne({
      ...baseFilter,
      teacher: params.teacherId,
    }),
    Routine.findOne({
      ...baseFilter,
      room: { $regex: `^${escapeRegex(params.room.trim())}$`, $options: "i" },
    }),
  ]);

  if (classConflict) {
    throw new ConflictError(
      `Class time conflict: this department/semester already has a routine (${classConflict.startTime}-${classConflict.endTime}) on ${params.dayOfWeek}`
    );
  }

  if (teacherConflict) {
    throw new ConflictError(
      `Teacher time conflict: the teacher is already assigned (${teacherConflict.startTime}-${teacherConflict.endTime}) on ${params.dayOfWeek}`
    );
  }

  if (roomConflict) {
    throw new ConflictError(
      `Room time conflict: room "${roomConflict.room}" is already booked (${roomConflict.startTime}-${roomConflict.endTime}) on ${params.dayOfWeek}`
    );
  }
};

export const createRoutine = async (
  input: CreateRoutineInput,
  createdByUserId: string
) => {
  await validateRoutineReferences({
    departmentId: input.department,
    academicSessionId: input.academicSession,
    semester: input.semester,
    subjectId: input.subject,
    teacherId: input.teacher,
  });

  await ensureNoTimeConflicts({
    departmentId: input.department,
    academicSessionId: input.academicSession,
    semester: input.semester,
    teacherId: input.teacher,
    dayOfWeek: input.dayOfWeek,
    startTime: input.startTime,
    endTime: input.endTime,
    room: input.room,
  });

  const routine = await Routine.create({
    department: input.department,
    academicSession: input.academicSession,
    semester: input.semester,
    subject: input.subject,
    teacher: input.teacher,
    dayOfWeek: input.dayOfWeek,
    startTime: input.startTime,
    endTime: input.endTime,
    room: input.room,
    createdBy: createdByUserId,
  });

  return routine.populate(routinePopulate);
};

export const listRoutines = async (query: Record<string, unknown>) => {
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
  if (typeof query.teacher === "string" && query.teacher) {
    filter.teacher = query.teacher;
  }
  if (typeof query.subject === "string" && query.subject) {
    filter.subject = query.subject;
  }
  if (typeof query.dayOfWeek === "string" && query.dayOfWeek) {
    filter.dayOfWeek = query.dayOfWeek;
  }
  if (typeof query.room === "string" && query.room.trim()) {
    filter.room = new RegExp(escapeRegex(query.room.trim()), "i");
  }
  if (typeof query.search === "string" && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), "i");
    const matchingSubjects = await Subject.find({
      $or: [{ name: regex }, { code: regex }],
    }).distinct("_id");
    filter.$or = [{ room: regex }, { subject: { $in: matchingSubjects } }];
  }

  const [items, total] = await Promise.all([
    Routine.find(filter)
      .populate(routinePopulate)
      .sort({ dayOfWeek: 1, startTime: 1, createdAt: sortDirection })
      .skip(skip)
      .limit(limit)
      .lean(),
    Routine.countDocuments(filter),
  ]);

  return {
    items,
    meta: buildPaginationMeta(total, page, limit),
  };
};

export const getRoutineById = async (id: string) => {
  const routine = await Routine.findById(id).populate(routinePopulate).lean();
  if (!routine) {
    throw new NotFoundError("Routine slot not found");
  }
  return routine;
};

export const updateRoutine = async (id: string, input: UpdateRoutineInput) => {
  const routine = await Routine.findById(id);
  if (!routine) {
    throw new NotFoundError("Routine slot not found");
  }

  if (!routine.isActive) {
    throw new BadRequestError("Cannot update a deactivated routine slot");
  }

  if (Object.keys(input).length === 0) {
    throw new BadRequestError("No update fields provided");
  }

  const nextDepartment = input.department ?? routine.department.toString();
  const nextSession =
    input.academicSession ?? routine.academicSession.toString();
  const nextSemester = input.semester ?? routine.semester;
  const nextSubject = input.subject ?? routine.subject.toString();
  const nextTeacher = input.teacher ?? routine.teacher.toString();
  const nextDayOfWeek = input.dayOfWeek ?? routine.dayOfWeek;
  const nextStartTime = input.startTime ?? routine.startTime;
  const nextEndTime = input.endTime ?? routine.endTime;
  const nextRoom = input.room ?? routine.room;

  if (nextEndTime <= nextStartTime) {
    throw new BadRequestError("End time must be after start time");
  }

  await validateRoutineReferences({
    departmentId: nextDepartment,
    academicSessionId: nextSession,
    semester: nextSemester,
    subjectId: nextSubject,
    teacherId: nextTeacher,
  });

  await ensureNoTimeConflicts({
    excludeId: routine._id.toString(),
    departmentId: nextDepartment,
    academicSessionId: nextSession,
    semester: nextSemester,
    teacherId: nextTeacher,
    dayOfWeek: nextDayOfWeek,
    startTime: nextStartTime,
    endTime: nextEndTime,
    room: nextRoom,
  });

  routine.department = nextDepartment as unknown as typeof routine.department;
  routine.academicSession =
    nextSession as unknown as typeof routine.academicSession;
  routine.semester = nextSemester;
  routine.subject = nextSubject as unknown as typeof routine.subject;
  routine.teacher = nextTeacher as unknown as typeof routine.teacher;
  routine.dayOfWeek = nextDayOfWeek;
  routine.startTime = nextStartTime;
  routine.endTime = nextEndTime;
  routine.room = nextRoom;

  await routine.save();
  return routine.populate(routinePopulate);
};

export const setRoutineStatus = async (id: string, isActive: boolean) => {
  const routine = await Routine.findById(id);
  if (!routine) {
    throw new NotFoundError("Routine slot not found");
  }

  if (isActive && !routine.isActive) {
    await ensureNoTimeConflicts({
      excludeId: routine._id.toString(),
      departmentId: routine.department.toString(),
      academicSessionId: routine.academicSession.toString(),
      semester: routine.semester,
      teacherId: routine.teacher.toString(),
      dayOfWeek: routine.dayOfWeek,
      startTime: routine.startTime,
      endTime: routine.endTime,
      room: routine.room,
    });
  }

  routine.isActive = isActive;
  routine.deactivatedAt = isActive ? undefined : new Date();
  await routine.save();

  return routine.populate(routinePopulate);
};
