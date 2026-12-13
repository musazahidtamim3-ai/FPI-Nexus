import { Department, Subject } from "../../models";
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
import { CreateSubjectInput, UpdateSubjectInput } from "./subject.validation";

const ensureActiveDepartment = async (departmentId: string) => {
  const department = await Department.findById(departmentId);
  if (!department) {
    throw new NotFoundError("Department not found");
  }
  if (!department.isActive) {
    throw new BadRequestError("Cannot assign subject to a deactivated department");
  }
  return department;
};

export const createSubject = async (input: CreateSubjectInput) => {
  await ensureActiveDepartment(input.department);

  const duplicate = await Subject.findOne({
    code: input.code.toUpperCase(),
    department: input.department,
  });
  if (duplicate) {
    throw new ConflictError(
      "A subject with this code already exists in the selected department"
    );
  }

  const subject = await Subject.create({
    name: input.name,
    code: input.code.toUpperCase(),
    department: input.department,
    semester: input.semester,
    credits: input.credits,
    description: input.description,
  });

  return subject.populate("department", "name code isActive");
};

export const listSubjects = async (query: Record<string, unknown>) => {
  const { page, limit, skip, sortDirection } = parsePagination(query);
  const filter: Record<string, unknown> = {};

  const isActive = parseBooleanFilter(query.isActive);
  if (isActive !== undefined) {
    filter.isActive = isActive;
  }

  if (typeof query.department === "string" && query.department) {
    filter.department = query.department;
  }

  if (query.semester !== undefined && query.semester !== "") {
    filter.semester = Number(query.semester);
  }

  if (typeof query.search === "string" && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), "i");
    filter.$or = [{ name: regex }, { code: regex }];
  }

  const [items, total] = await Promise.all([
    Subject.find(filter)
      .populate("department", "name code isActive")
      .sort({ semester: 1, createdAt: sortDirection })
      .skip(skip)
      .limit(limit)
      .lean(),
    Subject.countDocuments(filter),
  ]);

  return {
    items,
    meta: buildPaginationMeta(total, page, limit),
  };
};

export const getSubjectById = async (id: string) => {
  const subject = await Subject.findById(id)
    .populate("department", "name code isActive")
    .lean();

  if (!subject) {
    throw new NotFoundError("Subject not found");
  }

  return subject;
};

export const updateSubject = async (id: string, input: UpdateSubjectInput) => {
  const subject = await Subject.findById(id);
  if (!subject) {
    throw new NotFoundError("Subject not found");
  }

  if (Object.keys(input).length === 0) {
    throw new BadRequestError("No update fields provided");
  }

  const targetDepartment = input.department ?? subject.department.toString();
  const targetCode = (input.code ?? subject.code).toUpperCase();

  if (input.department) {
    await ensureActiveDepartment(input.department);
  }

  if (input.code || input.department) {
    const duplicate = await Subject.findOne({
      _id: { $ne: subject._id },
      code: targetCode,
      department: targetDepartment,
    });
    if (duplicate) {
      throw new ConflictError(
        "Another subject with this code already exists in the selected department"
      );
    }
  }

  if (input.name !== undefined) subject.name = input.name;
  if (input.code !== undefined) subject.code = targetCode;
  if (input.department !== undefined) {
    subject.department = input.department as unknown as typeof subject.department;
  }
  if (input.semester !== undefined) subject.semester = input.semester as typeof subject.semester;
  if (input.credits !== undefined) subject.credits = input.credits;
  if (input.description !== undefined) subject.description = input.description;

  await subject.save();
  return subject.populate("department", "name code isActive");
};

export const setSubjectStatus = async (id: string, isActive: boolean) => {
  const subject = await Subject.findById(id);
  if (!subject) {
    throw new NotFoundError("Subject not found");
  }

  subject.isActive = isActive;
  subject.deactivatedAt = isActive ? undefined : new Date();
  await subject.save();

  return subject.populate("department", "name code isActive");
};
