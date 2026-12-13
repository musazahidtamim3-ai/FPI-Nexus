import {
  deleteFromCloudinary,
  uploadBufferToCloudinary,
} from "../../config/cloudinary";
import { Resource } from "../../models";
import {
  BadRequestError,
  ForbiddenError,
  NotFoundError,
} from "../../utils/AppError";
import {
  buildPaginationMeta,
  escapeRegex,
  parsePagination,
} from "../../utils/pagination";
import {
  ensureTeacherAssignedToSubject,
  getTeacherActiveAssignments,
  resolveAuthenticatedTeacher,
} from "../../utils/teacherScope";
import { CreateMaterialInput, UpdateMaterialInput } from "./material.validation";

const materialPopulate = [
  { path: "subject", select: "name code semester" },
  { path: "department", select: "name code" },
  { path: "academicSession", select: "name isCurrent" },
  {
    path: "uploadedBy",
    select: "teacherId designation user",
    populate: { path: "user", select: "fullName email" },
  },
];

export const uploadStudyMaterial = async (
  userId: string,
  input: CreateMaterialInput,
  file?: Express.Multer.File
) => {
  if (!file) {
    throw new BadRequestError("Study material file is required");
  }

  const teacher = await resolveAuthenticatedTeacher(userId);
  const assignment = await ensureTeacherAssignedToSubject(
    teacher._id.toString(),
    input.subject,
    input.academicSession
  );

  const uploaded = await uploadBufferToCloudinary(file.buffer, {
    folder: "fpi-nexus/materials",
    fileName: file.originalname,
  });

  try {
    const resource = await Resource.create({
      title: input.title,
      description: input.description,
      resourceType: input.resourceType,
      subject: input.subject,
      department: assignment.department,
      academicSession: assignment.academicSession,
      semester: assignment.semester,
      uploadedBy: teacher._id,
      fileUrl: uploaded.secureUrl,
      filePublicId: uploaded.publicId,
      fileName: file.originalname,
      fileSize: file.size || uploaded.bytes,
      mimeType: file.mimetype,
    });

    return resource.populate(materialPopulate);
  } catch (error) {
    await deleteFromCloudinary(uploaded.publicId, file.mimetype).catch(
      () => undefined
    );
    throw error;
  }
};

export const listTeacherMaterials = async (
  userId: string,
  query: Record<string, unknown>
) => {
  const teacher = await resolveAuthenticatedTeacher(userId);
  const { page, limit, skip, sortDirection } = parsePagination(query);
  const filter: Record<string, unknown> = { isActive: true };

  if (typeof query.subject === "string" && query.subject) {
    const academicSessionId =
      typeof query.academicSession === "string" && query.academicSession
        ? query.academicSession
        : undefined;

    await ensureTeacherAssignedToSubject(
      teacher._id.toString(),
      query.subject,
      academicSessionId
    );

    filter.subject = query.subject;
    if (academicSessionId) {
      filter.academicSession = academicSessionId;
    } else {
      const assignments = await getTeacherActiveAssignments(teacher._id.toString());
      const allowedSessions = assignments
        .filter((a) => a.subject.toString() === query.subject)
        .map((a) => a.academicSession);
      filter.academicSession = { $in: allowedSessions };
    }
  } else {
    const assignments = await getTeacherActiveAssignments(
      teacher._id.toString(),
      typeof query.academicSession === "string" && query.academicSession
        ? query.academicSession
        : undefined
    );

    if (assignments.length === 0) {
      return {
        items: [],
        meta: buildPaginationMeta(0, page, limit),
      };
    }

    filter.$or = assignments.map((a) => ({
      subject: a.subject,
      academicSession: a.academicSession,
    }));
  }

  if (typeof query.resourceType === "string" && query.resourceType) {
    filter.resourceType = query.resourceType;
  }

  if (typeof query.search === "string" && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), "i");
    filter.$and = [{ $or: [{ title: regex }, { description: regex }, { fileName: regex }] }];
  }

  const [items, total] = await Promise.all([
    Resource.find(filter)
      .populate(materialPopulate)
      .sort({ createdAt: sortDirection })
      .skip(skip)
      .limit(limit)
      .lean(),
    Resource.countDocuments(filter),
  ]);

  return {
    items,
    meta: buildPaginationMeta(total, page, limit),
  };
};

export const updateTeacherMaterial = async (
  userId: string,
  materialId: string,
  input: UpdateMaterialInput
) => {
  if (Object.keys(input).length === 0) {
    throw new BadRequestError("No update fields provided");
  }

  const teacher = await resolveAuthenticatedTeacher(userId);
  const material = await Resource.findById(materialId);

  if (!material || !material.isActive) {
    throw new NotFoundError("Study material not found");
  }

  if (material.uploadedBy.toString() !== teacher._id.toString()) {
    throw new ForbiddenError(
      "Access denied: you can only modify study materials you uploaded"
    );
  }

  await ensureTeacherAssignedToSubject(
    teacher._id.toString(),
    material.subject.toString(),
    material.academicSession.toString()
  );

  if (input.title !== undefined) material.title = input.title;
  if (input.description !== undefined) material.description = input.description;
  if (input.resourceType !== undefined) material.resourceType = input.resourceType;

  await material.save();
  return material.populate(materialPopulate);
};

export const deleteTeacherMaterial = async (
  userId: string,
  materialId: string
) => {
  const teacher = await resolveAuthenticatedTeacher(userId);
  const material = await Resource.findById(materialId);

  if (!material || !material.isActive) {
    throw new NotFoundError("Study material not found");
  }

  if (material.uploadedBy.toString() !== teacher._id.toString()) {
    throw new ForbiddenError(
      "Access denied: you can only remove study materials you uploaded"
    );
  }

  await deleteFromCloudinary(material.filePublicId, material.mimeType).catch(
    () => undefined
  );

  material.isActive = false;
  material.deactivatedAt = new Date();
  await material.save();

  return material;
};
