import { AcademicSession } from "../../models";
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
import { CreateSessionInput, UpdateSessionInput } from "./session.validation";

export const createSession = async (input: CreateSessionInput) => {
  const existing = await AcademicSession.findOne({
    name: { $regex: `^${escapeRegex(input.name)}$`, $options: "i" },
  });
  if (existing) {
    throw new ConflictError("An academic session with this name already exists");
  }

  if (input.isCurrent) {
    await AcademicSession.updateMany(
      { isCurrent: true },
      { $set: { isCurrent: false } }
    );
  }

  return AcademicSession.create({
    name: input.name,
    startDate: input.startDate,
    endDate: input.endDate,
    isCurrent: input.isCurrent,
  });
};

export const listSessions = async (query: Record<string, unknown>) => {
  const { page, limit, skip, sortDirection } = parsePagination(query);
  const filter: Record<string, unknown> = {};

  const isActive = parseBooleanFilter(query.isActive);
  if (isActive !== undefined) {
    filter.isActive = isActive;
  }

  const isCurrent = parseBooleanFilter(query.isCurrent);
  if (isCurrent !== undefined) {
    filter.isCurrent = isCurrent;
  }

  if (typeof query.search === "string" && query.search.trim()) {
    filter.name = new RegExp(escapeRegex(query.search.trim()), "i");
  }

  const [items, total] = await Promise.all([
    AcademicSession.find(filter)
      .sort({ startDate: sortDirection, createdAt: sortDirection })
      .skip(skip)
      .limit(limit)
      .lean(),
    AcademicSession.countDocuments(filter),
  ]);

  return {
    items,
    meta: buildPaginationMeta(total, page, limit),
  };
};

export const getCurrentSession = async () => {
  const session = await AcademicSession.findOne({
    isCurrent: true,
    isActive: true,
  }).lean();

  if (!session) {
    throw new NotFoundError("No active current academic session is configured");
  }

  return session;
};

export const getSessionById = async (id: string) => {
  const session = await AcademicSession.findById(id).lean();
  if (!session) {
    throw new NotFoundError("Academic session not found");
  }
  return session;
};

export const updateSession = async (id: string, input: UpdateSessionInput) => {
  const session = await AcademicSession.findById(id);
  if (!session) {
    throw new NotFoundError("Academic session not found");
  }

  if (
    input.name === undefined &&
    input.startDate === undefined &&
    input.endDate === undefined &&
    input.isCurrent === undefined
  ) {
    throw new BadRequestError("No update fields provided");
  }

  if (input.name) {
    const duplicate = await AcademicSession.findOne({
      _id: { $ne: session._id },
      name: { $regex: `^${escapeRegex(input.name)}$`, $options: "i" },
    });
    if (duplicate) {
      throw new ConflictError("Another academic session with this name exists");
    }
    session.name = input.name;
  }

  const nextStart = input.startDate ?? session.startDate;
  const nextEnd = input.endDate ?? session.endDate;
  if (nextEnd <= nextStart) {
    throw new BadRequestError("Session end date must be after start date");
  }

  session.startDate = nextStart;
  session.endDate = nextEnd;

  if (input.isCurrent === true) {
    if (!session.isActive) {
      throw new BadRequestError(
        "Cannot mark a deactivated academic session as current"
      );
    }
    await AcademicSession.updateMany(
      { _id: { $ne: session._id }, isCurrent: true },
      { $set: { isCurrent: false } }
    );
    session.isCurrent = true;
  } else if (input.isCurrent === false) {
    session.isCurrent = false;
  }

  await session.save();
  return session;
};

export const setCurrentSession = async (id: string) => {
  const session = await AcademicSession.findById(id);
  if (!session) {
    throw new NotFoundError("Academic session not found");
  }

  if (!session.isActive) {
    throw new BadRequestError(
      "Cannot set a deactivated academic session as current"
    );
  }

  await AcademicSession.updateMany(
    { _id: { $ne: session._id }, isCurrent: true },
    { $set: { isCurrent: false } }
  );

  session.isCurrent = true;
  await session.save();
  return session;
};

export const setSessionStatus = async (id: string, isActive: boolean) => {
  const session = await AcademicSession.findById(id);
  if (!session) {
    throw new NotFoundError("Academic session not found");
  }

  if (!isActive && session.isCurrent) {
    throw new BadRequestError(
      "Cannot deactivate the current academic session. Assign another current session first"
    );
  }

  session.isActive = isActive;
  session.deactivatedAt = isActive ? undefined : new Date();
  await session.save();
  return session;
};
