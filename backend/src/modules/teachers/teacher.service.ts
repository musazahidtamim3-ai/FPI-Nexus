import bcrypt from "bcrypt";
import { Department, Teacher, User } from "../../models";
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from "../../utils/AppError";
import { generateTeacherId } from "../../utils/idGenerator";
import {
  buildPaginationMeta,
  escapeRegex,
  parseBooleanFilter,
  parsePagination,
} from "../../utils/pagination";
import { BCRYPT_SALT_ROUNDS } from "../auth/auth.service";
import { CreateTeacherInput, UpdateTeacherInput } from "./teacher.validation";

const teacherPopulate = [
  { path: "user", select: "fullName email phone avatarUrl role isActive lastLoginAt" },
  { path: "department", select: "name code isActive" },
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

export const createTeacher = async (input: CreateTeacherInput) => {
  const department = await ensureActiveDepartment(input.department);

  const existingEmail = await User.findOne({ email: input.email.toLowerCase() });
  if (existingEmail) {
    throw new ConflictError("A user with this email already exists");
  }

  if (input.employeeId) {
    const existingEmployee = await Teacher.findOne({
      employeeId: input.employeeId,
    });
    if (existingEmployee) {
      throw new ConflictError("A teacher with this employee ID already exists");
    }
  }

  const hashedPassword = await bcrypt.hash(input.password, BCRYPT_SALT_ROUNDS);
  const teacherId = await generateTeacherId(department.code);
  const employeeId = input.employeeId ?? teacherId;

  const user = await User.create({
    fullName: input.fullName,
    email: input.email.toLowerCase(),
    password: hashedPassword,
    role: "teacher",
    phone: input.phone,
  });

  try {
    const teacher = await Teacher.create({
      user: user._id,
      teacherId,
      department: input.department,
      employeeId,
      designation: input.designation,
      qualification: input.qualification,
      joiningDate: input.joiningDate,
    });

    return teacher.populate(teacherPopulate);
  } catch (error) {
    await User.findByIdAndDelete(user._id).catch(() => undefined);
    throw error;
  }
};

export const listTeachers = async (query: Record<string, unknown>) => {
  const { page, limit, skip, sortDirection } = parsePagination(query);
  const filter: Record<string, unknown> = {};

  const isActive = parseBooleanFilter(query.isActive);
  if (isActive !== undefined) {
    filter.isActive = isActive;
  }

  if (typeof query.department === "string" && query.department) {
    filter.department = query.department;
  }

  if (typeof query.search === "string" && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), "i");
    const matchingUsers = await User.find({
      role: "teacher",
      $or: [{ fullName: regex }, { email: regex }],
    }).distinct("_id");

    filter.$or = [
      { teacherId: regex },
      { employeeId: regex },
      { designation: regex },
      { user: { $in: matchingUsers } },
    ];
  }

  const [items, total] = await Promise.all([
    Teacher.find(filter)
      .populate(teacherPopulate)
      .sort({ createdAt: sortDirection })
      .skip(skip)
      .limit(limit)
      .lean(),
    Teacher.countDocuments(filter),
  ]);

  return {
    items,
    meta: buildPaginationMeta(total, page, limit),
  };
};

export const getTeacherById = async (id: string) => {
  const teacher = await Teacher.findById(id).populate(teacherPopulate).lean();
  if (!teacher) {
    throw new NotFoundError("Teacher not found");
  }
  return teacher;
};

export const updateTeacher = async (id: string, input: UpdateTeacherInput) => {
  const teacher = await Teacher.findById(id);
  if (!teacher) {
    throw new NotFoundError("Teacher not found");
  }

  if (Object.keys(input).length === 0) {
    throw new BadRequestError("No update fields provided");
  }

  if (input.department) {
    await ensureActiveDepartment(input.department);
  }

  if (input.employeeId) {
    const duplicate = await Teacher.findOne({
      _id: { $ne: teacher._id },
      employeeId: input.employeeId,
    });
    if (duplicate) {
      throw new ConflictError("Another teacher with this employee ID exists");
    }
  }

  if (input.fullName !== undefined || input.phone !== undefined) {
    const userUpdates: Record<string, unknown> = {};
    if (input.fullName !== undefined) userUpdates.fullName = input.fullName;
    if (input.phone !== undefined) userUpdates.phone = input.phone;
    await User.findByIdAndUpdate(teacher.user, { $set: userUpdates });
  }

  if (input.department !== undefined) {
    teacher.department = input.department as unknown as typeof teacher.department;
  }
  if (input.employeeId !== undefined) teacher.employeeId = input.employeeId;
  if (input.designation !== undefined) teacher.designation = input.designation;
  if (input.qualification !== undefined) {
    teacher.qualification = input.qualification;
  }
  if (input.joiningDate !== undefined) teacher.joiningDate = input.joiningDate;

  await teacher.save();
  return teacher.populate(teacherPopulate);
};

export const setTeacherStatus = async (id: string, isActive: boolean) => {
  const teacher = await Teacher.findById(id);
  if (!teacher) {
    throw new NotFoundError("Teacher not found");
  }

  const now = new Date();
  teacher.isActive = isActive;
  teacher.deactivatedAt = isActive ? undefined : now;
  await teacher.save();

  if (isActive) {
    await User.findByIdAndUpdate(teacher.user, {
      $set: { isActive: true },
      $unset: { deactivatedAt: 1 },
    });
  } else {
    await User.findByIdAndUpdate(teacher.user, {
      $set: { isActive: false, deactivatedAt: now },
      $inc: { tokenVersion: 1 },
    });
  }

  return teacher.populate(teacherPopulate);
};
