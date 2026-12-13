import {
  AcademicSession,
  Department,
  Subject,
  Teacher,
  TeacherAssignment,
  User,
} from "../../models";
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
  CreateTeacherAssignmentInput,
  UpdateTeacherAssignmentInput,
} from "./teacherAssignment.validation";

const assignmentPopulate = [
  {
    path: "teacher",
    select: "teacherId employeeId designation isActive user",
    populate: { path: "user", select: "fullName email isActive" },
  },
  { path: "subject", select: "name code semester credits isActive" },
  { path: "department", select: "name code isActive" },
  { path: "academicSession", select: "name isCurrent isActive" },
  { path: "assignedBy", select: "fullName email" },
];

const validateAssignmentTargets = async (params: {
  teacherId: string;
  subjectId: string;
  academicSessionId: string;
  expectedDepartmentId?: string;
  expectedSemester?: number;
}) => {
  const [teacher, subject, session] = await Promise.all([
    Teacher.findById(params.teacherId),
    Subject.findById(params.subjectId),
    AcademicSession.findById(params.academicSessionId),
  ]);

  if (!teacher) throw new NotFoundError("Teacher not found");
  if (!teacher.isActive) {
    throw new BadRequestError("Cannot assign subjects to a deactivated teacher");
  }

  if (!subject) throw new NotFoundError("Subject not found");
  if (!subject.isActive) {
    throw new BadRequestError("Cannot assign a deactivated subject");
  }

  const department = await Department.findById(subject.department);
  if (!department || !department.isActive) {
    throw new BadRequestError("Subject department is missing or deactivated");
  }

  if (!session) throw new NotFoundError("Academic session not found");
  if (!session.isActive) {
    throw new BadRequestError("Cannot assign subjects in a deactivated session");
  }

  if (
    params.expectedDepartmentId &&
    params.expectedDepartmentId !== subject.department.toString()
  ) {
    throw new BadRequestError(
      "Assignment department does not match the subject's department"
    );
  }

  if (
    params.expectedSemester !== undefined &&
    params.expectedSemester !== subject.semester
  ) {
    throw new BadRequestError(
      "Assignment semester does not match the subject's semester"
    );
  }

  return { teacher, subject, session };
};

export const createTeacherAssignment = async (
  input: CreateTeacherAssignmentInput,
  assignedByUserId: string
) => {
  const { subject } = await validateAssignmentTargets({
    teacherId: input.teacher,
    subjectId: input.subject,
    academicSessionId: input.academicSession,
    expectedDepartmentId: input.department,
    expectedSemester: input.semester,
  });

  const duplicate = await TeacherAssignment.findOne({
    teacher: input.teacher,
    subject: input.subject,
    academicSession: input.academicSession,
    isActive: true,
  });

  if (duplicate) {
    throw new ConflictError(
      "This teacher is already assigned to this subject in the selected academic session"
    );
  }

  const assignment = await TeacherAssignment.create({
    teacher: input.teacher,
    subject: input.subject,
    department: subject.department,
    academicSession: input.academicSession,
    semester: subject.semester,
    assignedBy: assignedByUserId,
  });

  return assignment.populate(assignmentPopulate);
};

export const listTeacherAssignments = async (
  query: Record<string, unknown>
) => {
  const { page, limit, skip, sortDirection } = parsePagination(query);
  const filter: Record<string, unknown> = {};

  const isActive = parseBooleanFilter(query.isActive);
  if (isActive !== undefined) {
    filter.isActive = isActive;
  }

  if (typeof query.teacher === "string" && query.teacher) {
    filter.teacher = query.teacher;
  }
  if (typeof query.subject === "string" && query.subject) {
    filter.subject = query.subject;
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

  if (typeof query.search === "string" && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), "i");
    const [matchingUsers, matchingSubjects] = await Promise.all([
      User.find({
        role: "teacher",
        $or: [{ fullName: regex }, { email: regex }],
      }).distinct("_id"),
      Subject.find({
        $or: [{ name: regex }, { code: regex }],
      }).distinct("_id"),
    ]);

    const matchingTeachers = await Teacher.find({
      $or: [
        { teacherId: regex },
        { employeeId: regex },
        { user: { $in: matchingUsers } },
      ],
    }).distinct("_id");

    filter.$or = [
      { teacher: { $in: matchingTeachers } },
      { subject: { $in: matchingSubjects } },
    ];
  }

  const [items, total] = await Promise.all([
    TeacherAssignment.find(filter)
      .populate(assignmentPopulate)
      .sort({ createdAt: sortDirection })
      .skip(skip)
      .limit(limit)
      .lean(),
    TeacherAssignment.countDocuments(filter),
  ]);

  return {
    items,
    meta: buildPaginationMeta(total, page, limit),
  };
};

export const getTeacherAssignmentById = async (id: string) => {
  const assignment = await TeacherAssignment.findById(id)
    .populate(assignmentPopulate)
    .lean();

  if (!assignment) {
    throw new NotFoundError("Teacher assignment not found");
  }

  return assignment;
};

export const updateTeacherAssignment = async (
  id: string,
  input: UpdateTeacherAssignmentInput
) => {
  const assignment = await TeacherAssignment.findById(id);
  if (!assignment) {
    throw new NotFoundError("Teacher assignment not found");
  }

  if (!assignment.isActive) {
    throw new BadRequestError("Cannot update a deactivated teacher assignment");
  }

  if (Object.keys(input).length === 0) {
    throw new BadRequestError("No update fields provided");
  }

  const nextTeacher = input.teacher ?? assignment.teacher.toString();
  const nextSubject = input.subject ?? assignment.subject.toString();
  const nextSession =
    input.academicSession ?? assignment.academicSession.toString();

  const { subject } = await validateAssignmentTargets({
    teacherId: nextTeacher,
    subjectId: nextSubject,
    academicSessionId: nextSession,
    expectedDepartmentId: input.department,
    expectedSemester: input.semester,
  });

  const duplicate = await TeacherAssignment.findOne({
    _id: { $ne: assignment._id },
    teacher: nextTeacher,
    subject: nextSubject,
    academicSession: nextSession,
    isActive: true,
  });

  if (duplicate) {
    throw new ConflictError(
      "Another active assignment exists for this teacher, subject, and academic session"
    );
  }

  assignment.teacher = nextTeacher as unknown as typeof assignment.teacher;
  assignment.subject = nextSubject as unknown as typeof assignment.subject;
  assignment.academicSession =
    nextSession as unknown as typeof assignment.academicSession;
  assignment.department = subject.department;
  assignment.semester = subject.semester;

  await assignment.save();
  return assignment.populate(assignmentPopulate);
};

export const deactivateTeacherAssignment = async (id: string) => {
  const assignment = await TeacherAssignment.findById(id);
  if (!assignment) {
    throw new NotFoundError("Teacher assignment not found");
  }

  assignment.isActive = false;
  assignment.deactivatedAt = new Date();
  await assignment.save();

  return assignment.populate(assignmentPopulate);
};
