import { Department } from "../../models";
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
  CreateDepartmentInput,
  UpdateDepartmentInput,
} from "./department.validation";

export const createDepartment = async (input: CreateDepartmentInput) => {
  const existing = await Department.findOne({
    $or: [
      { code: input.code.toUpperCase() },
      { name: { $regex: `^${escapeRegex(input.name)}$`, $options: "i" } },
    ],
  });

  if (existing) {
    throw new ConflictError("Department with this name or code already exists");
  }

  return Department.create({
    name: input.name,
    code: input.code.toUpperCase(),
    description: input.description,
  });
};

export const listDepartments = async (query: Record<string, unknown>) => {
  const { page, limit, skip, sortDirection } = parsePagination(query);
  const filter: Record<string, unknown> = {};

  const isActive = parseBooleanFilter(query.isActive);
  if (isActive !== undefined) {
    filter.isActive = isActive;
  }

  if (typeof query.search === "string" && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), "i");
    filter.$or = [{ name: regex }, { code: regex }];
  }

  const [items, total] = await Promise.all([
    Department.find(filter)
      .sort({ createdAt: sortDirection })
      .skip(skip)
      .limit(limit)
      .lean(),
    Department.countDocuments(filter),
  ]);

  return {
    items,
    meta: buildPaginationMeta(total, page, limit),
  };
};

export const getDepartmentById = async (id: string) => {
  const department = await Department.findById(id).lean();
  if (!department) {
    throw new NotFoundError("Department not found");
  }
  return department;
};

export const updateDepartment = async (
  id: string,
  input: UpdateDepartmentInput
) => {
  const department = await Department.findById(id);
  if (!department) {
    throw new NotFoundError("Department not found");
  }

  if (!input.name && !input.code && input.description === undefined) {
    throw new BadRequestError("No update fields provided");
  }

  if (input.name || input.code) {
    const orConditions: Record<string, unknown>[] = [];
    if (input.code) {
      orConditions.push({ code: input.code.toUpperCase() });
    }
    if (input.name) {
      orConditions.push({
        name: { $regex: `^${escapeRegex(input.name)}$`, $options: "i" },
      });
    }

    const duplicate = await Department.findOne({
      _id: { $ne: department._id },
      $or: orConditions,
    });
    if (duplicate) {
      throw new ConflictError("Another department with this name or code exists");
    }
  }

  if (input.name !== undefined) department.name = input.name;
  if (input.code !== undefined) department.code = input.code.toUpperCase();
  if (input.description !== undefined) department.description = input.description;

  await department.save();
  return department;
};

export const setDepartmentStatus = async (id: string, isActive: boolean) => {
  const department = await Department.findById(id);
  if (!department) {
    throw new NotFoundError("Department not found");
  }

  department.isActive = isActive;
  department.deactivatedAt = isActive ? undefined : new Date();
  await department.save();

  return department;
};
