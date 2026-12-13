import { AcademicSession, Department, Notice } from "../../models";
import { BadRequestError, NotFoundError } from "../../utils/AppError";
import {
  buildPaginationMeta,
  escapeRegex,
  parseBooleanFilter,
  parsePagination,
} from "../../utils/pagination";
import { CreateNoticeInput, UpdateNoticeInput } from "./notice.validation";

const noticePopulate = [
  { path: "department", select: "name code isActive" },
  { path: "academicSession", select: "name isCurrent isActive" },
  { path: "createdBy", select: "fullName email" },
];

const validateNoticeTargets = async (params: {
  departmentId?: string | null;
  academicSessionId?: string | null;
}) => {
  if (params.departmentId) {
    const department = await Department.findById(params.departmentId);
    if (!department) throw new NotFoundError("Department not found");
    if (!department.isActive) {
      throw new BadRequestError("Cannot target a deactivated department");
    }
  }

  if (params.academicSessionId) {
    const session = await AcademicSession.findById(params.academicSessionId);
    if (!session) throw new NotFoundError("Academic session not found");
    if (!session.isActive) {
      throw new BadRequestError("Cannot target a deactivated academic session");
    }
  }
};

export const createNotice = async (
  input: CreateNoticeInput,
  createdByUserId: string
) => {
  await validateNoticeTargets({
    departmentId: input.department,
    academicSessionId: input.academicSession,
  });

  const now = new Date();
  if (input.expiresAt && input.expiresAt <= now) {
    throw new BadRequestError("Notice expiration date must be in the future");
  }

  const notice = await Notice.create({
    title: input.title,
    content: input.content,
    targetRoles: input.targetRoles,
    department: input.department,
    semester: input.semester,
    academicSession: input.academicSession,
    isPublished: input.isPublished,
    publishedAt: input.isPublished ? now : undefined,
    expiresAt: input.expiresAt,
    createdBy: createdByUserId,
  });

  return notice.populate(noticePopulate);
};

export const listNotices = async (query: Record<string, unknown>) => {
  const { page, limit, skip, sortDirection } = parsePagination(query);
  const filter: Record<string, unknown> = {};

  const isActive = parseBooleanFilter(query.isActive);
  if (isActive !== undefined) {
    filter.isActive = isActive;
  }

  const isPublished = parseBooleanFilter(query.isPublished);
  if (isPublished !== undefined) {
    filter.isPublished = isPublished;
  }

  if (typeof query.targetRole === "string" && query.targetRole) {
    filter.targetRoles = query.targetRole;
  }
  if (typeof query.department === "string" && query.department) {
    filter.department = query.department;
  }
  if (query.semester !== undefined && query.semester !== "") {
    filter.semester = Number(query.semester);
  }
  if (typeof query.academicSession === "string" && query.academicSession) {
    filter.academicSession = query.academicSession;
  }

  if (typeof query.search === "string" && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), "i");
    filter.$or = [{ title: regex }, { content: regex }];
  }

  const [items, total] = await Promise.all([
    Notice.find(filter)
      .populate(noticePopulate)
      .sort({ publishedAt: -1, createdAt: sortDirection })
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

export const getNoticeById = async (id: string) => {
  const notice = await Notice.findById(id).populate(noticePopulate).lean();
  if (!notice) {
    throw new NotFoundError("Notice not found");
  }
  return notice;
};

export const updateNotice = async (id: string, input: UpdateNoticeInput) => {
  const notice = await Notice.findById(id);
  if (!notice) {
    throw new NotFoundError("Notice not found");
  }

  if (!notice.isActive) {
    throw new BadRequestError("Cannot update a deactivated notice");
  }

  if (Object.keys(input).length === 0) {
    throw new BadRequestError("No update fields provided");
  }

  await validateNoticeTargets({
    departmentId: input.department,
    academicSessionId: input.academicSession,
  });

  if (input.expiresAt !== undefined && input.expiresAt !== null) {
    const referenceDate =
      input.isPublished === true ? new Date() : notice.publishedAt ?? new Date();
    if (input.expiresAt <= referenceDate) {
      throw new BadRequestError(
        "Notice expiration date must be after the publish date"
      );
    }
  }

  if (input.title !== undefined) notice.title = input.title;
  if (input.content !== undefined) notice.content = input.content;
  if (input.targetRoles !== undefined) notice.targetRoles = input.targetRoles;

  if (input.department === null) notice.department = undefined;
  else if (input.department !== undefined) {
    notice.department = input.department as unknown as typeof notice.department;
  }

  if (input.semester === null) notice.semester = undefined;
  else if (input.semester !== undefined) {
    notice.semester = input.semester;
  }

  if (input.academicSession === null) notice.academicSession = undefined;
  else if (input.academicSession !== undefined) {
    notice.academicSession =
      input.academicSession as unknown as typeof notice.academicSession;
  }

  if (input.expiresAt === null) notice.expiresAt = undefined;
  else if (input.expiresAt !== undefined) {
    notice.expiresAt = input.expiresAt;
  }

  if (input.isPublished === true && !notice.isPublished) {
    notice.isPublished = true;
    notice.publishedAt = new Date();
  } else if (input.isPublished === false) {
    notice.isPublished = false;
    notice.publishedAt = undefined;
  }

  await notice.save();
  return notice.populate(noticePopulate);
};

export const setNoticePublishState = async (
  id: string,
  isPublished: boolean
) => {
  const notice = await Notice.findById(id);
  if (!notice) {
    throw new NotFoundError("Notice not found");
  }

  if (isPublished) {
    if (!notice.isActive) {
      throw new BadRequestError("Cannot publish a deactivated notice");
    }
    if (notice.expiresAt && notice.expiresAt <= new Date()) {
      throw new BadRequestError(
        "Cannot publish an already expired notice. Update expiresAt first"
      );
    }
    notice.isPublished = true;
    notice.publishedAt = notice.publishedAt ?? new Date();
  } else {
    notice.isPublished = false;
    notice.publishedAt = undefined;
  }

  await notice.save();
  return notice.populate(noticePopulate);
};

export const setNoticeStatus = async (id: string, isActive: boolean) => {
  const notice = await Notice.findById(id);
  if (!notice) {
    throw new NotFoundError("Notice not found");
  }

  notice.isActive = isActive;
  notice.deactivatedAt = isActive ? undefined : new Date();
  if (!isActive) {
    notice.isPublished = false;
  }
  await notice.save();

  return notice.populate(noticePopulate);
};
