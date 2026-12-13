import bcrypt from "bcrypt";
import { AcademicSession, Department, Student, User } from "../../models";
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from "../../utils/AppError";
import { generateStudentId } from "../../utils/idGenerator";
import {
  buildPaginationMeta,
  escapeRegex,
  parseBooleanFilter,
  parsePagination,
} from "../../utils/pagination";
import { BCRYPT_SALT_ROUNDS } from "../auth/auth.service";
import { CreateStudentInput, UpdateStudentInput } from "./student.validation";

const studentPopulate = [
  { path: "user", select: "fullName email phone avatarUrl role isActive lastLoginAt" },
  { path: "department", select: "name code isActive" },
  { path: "academicSession", select: "name startDate endDate isCurrent isActive" },
];

const ensureActiveDepartment = async (departmentId: string) => {
  const department = await Department.findById(departmentId);
  if (!department) {
    throw new NotFoundError("Department not found");
  }
  if (!department.isActive) {
    throw new BadRequestError("Selected department is deactivated");
  }
  return department;
};

const ensureActiveSession = async (sessionId: string) => {
  const session = await AcademicSession.findById(sessionId);
  if (!session) {
    throw new NotFoundError("Academic session not found");
  }
  if (!session.isActive) {
    throw new BadRequestError("Selected academic session is deactivated");
  }
  return session;
};

export const createStudent = async (input: CreateStudentInput) => {
  const [department] = await Promise.all([
    ensureActiveDepartment(input.department),
    ensureActiveSession(input.academicSession),
  ]);

  const [existingEmail, existingStudent] = await Promise.all([
    User.findOne({ email: input.email.toLowerCase() }),
    Student.findOne({
      $or: [
        { rollNumber: input.rollNumber },
        { registrationNumber: input.registrationNumber },
      ],
    }),
  ]);

  if (existingEmail) {
    throw new ConflictError("A user with this email already exists");
  }
  if (existingStudent) {
    throw new ConflictError(
      "A student with this roll number or registration number already exists"
    );
  }

  const hashedPassword = await bcrypt.hash(input.password, BCRYPT_SALT_ROUNDS);
  const studentId = await generateStudentId(department.code);

  const user = await User.create({
    fullName: input.fullName,
    email: input.email.toLowerCase(),
    password: hashedPassword,
    role: "student",
    phone: input.phone,
  });

  try {
    const student = await Student.create({
      user: user._id,
      studentId,
      department: input.department,
      academicSession: input.academicSession,
      semester: input.semester,
      rollNumber: input.rollNumber,
      registrationNumber: input.registrationNumber,
      guardianName: input.guardianName,
      guardianPhone: input.guardianPhone,
      address: input.address,
    });

    return student.populate(studentPopulate);
  } catch (error) {
    await User.findByIdAndDelete(user._id).catch(() => undefined);
    throw error;
  }
};

export const listStudents = async (query: Record<string, unknown>) => {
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

  if (typeof query.search === "string" && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), "i");
    const matchingUsers = await User.find({
      role: "student",
      $or: [{ fullName: regex }, { email: regex }],
    }).distinct("_id");

    filter.$or = [
      { studentId: regex },
      { rollNumber: regex },
      { registrationNumber: regex },
      { user: { $in: matchingUsers } },
    ];
  }

  const [items, total] = await Promise.all([
    Student.find(filter)
      .populate(studentPopulate)
      .sort({ createdAt: sortDirection })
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

export const getStudentById = async (id: string) => {
  const student = await Student.findById(id).populate(studentPopulate).lean();
  if (!student) {
    throw new NotFoundError("Student not found");
  }
  return student;
};

export const updateStudent = async (id: string, input: UpdateStudentInput) => {
  const student = await Student.findById(id);
  if (!student) {
    throw new NotFoundError("Student not found");
  }

  if (Object.keys(input).length === 0) {
    throw new BadRequestError("No update fields provided");
  }

  if (input.department) {
    await ensureActiveDepartment(input.department);
  }
  if (input.academicSession) {
    await ensureActiveSession(input.academicSession);
  }

  if (input.rollNumber || input.registrationNumber) {
    const orConditions: Record<string, unknown>[] = [];
    if (input.rollNumber) orConditions.push({ rollNumber: input.rollNumber });
    if (input.registrationNumber) {
      orConditions.push({ registrationNumber: input.registrationNumber });
    }

    const duplicate = await Student.findOne({
      _id: { $ne: student._id },
      $or: orConditions,
    });
    if (duplicate) {
      throw new ConflictError(
        "Another student with this roll number or registration number exists"
      );
    }
  }

  if (input.fullName !== undefined || input.phone !== undefined) {
    const userUpdates: Record<string, unknown> = {};
    if (input.fullName !== undefined) userUpdates.fullName = input.fullName;
    if (input.phone !== undefined) userUpdates.phone = input.phone;
    await User.findByIdAndUpdate(student.user, { $set: userUpdates });
  }

  if (input.department !== undefined) {
    student.department = input.department as unknown as typeof student.department;
  }
  if (input.academicSession !== undefined) {
    student.academicSession =
      input.academicSession as unknown as typeof student.academicSession;
  }
  if (input.semester !== undefined) {
    student.semester = input.semester as typeof student.semester;
  }
  if (input.rollNumber !== undefined) student.rollNumber = input.rollNumber;
  if (input.registrationNumber !== undefined) {
    student.registrationNumber = input.registrationNumber;
  }
  if (input.guardianName !== undefined) student.guardianName = input.guardianName;
  if (input.guardianPhone !== undefined) {
    student.guardianPhone = input.guardianPhone;
  }
  if (input.address !== undefined) student.address = input.address;

  await student.save();
  return student.populate(studentPopulate);
};

export const setStudentStatus = async (id: string, isActive: boolean) => {
  const student = await Student.findById(id);
  if (!student) {
    throw new NotFoundError("Student not found");
  }

  const now = new Date();
  student.isActive = isActive;
  student.deactivatedAt = isActive ? undefined : now;
  await student.save();

  if (isActive) {
    await User.findByIdAndUpdate(student.user, {
      $set: { isActive: true },
      $unset: { deactivatedAt: 1 },
    });
  } else {
    await User.findByIdAndUpdate(student.user, {
      $set: { isActive: false, deactivatedAt: now },
      $inc: { tokenVersion: 1 },
    });
  }

  return student.populate(studentPopulate);
};
