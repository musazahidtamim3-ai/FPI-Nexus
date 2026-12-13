import { Document, Model, Schema, Types, model, models } from "mongoose";
import {
  RESOURCE_TYPES,
  ResourceType,
  Semester,
  semesterFieldDefinition,
} from "./common";

export interface IResource extends Document {
  title: string;
  description?: string;
  resourceType: ResourceType;
  subject: Types.ObjectId;
  department: Types.ObjectId;
  academicSession: Types.ObjectId;
  semester: Semester;
  uploadedBy: Types.ObjectId;
  fileUrl: string;
  filePublicId: string;
  fileName: string;
  fileSize?: number;
  mimeType?: string;
  isActive: boolean;
  deactivatedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const resourceSchema = new Schema<IResource>(
  {
    title: {
      type: String,
      required: [true, "Resource title is required"],
      trim: true,
      maxlength: [200, "Resource title cannot exceed 200 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, "Description cannot exceed 1000 characters"],
    },
    resourceType: {
      type: String,
      enum: {
        values: RESOURCE_TYPES,
        message: "Invalid resource type",
      },
      required: [true, "Resource type is required"],
      default: "note",
    },
    subject: {
      type: Schema.Types.ObjectId,
      ref: "Subject",
      required: [true, "Subject is required"],
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: "Department",
      required: [true, "Department is required"],
    },
    academicSession: {
      type: Schema.Types.ObjectId,
      ref: "AcademicSession",
      required: [true, "Academic session is required"],
    },
    semester: semesterFieldDefinition,
    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: "Teacher",
      required: [true, "Uploader teacher is required"],
    },
    fileUrl: {
      type: String,
      required: [true, "File URL is required"],
      trim: true,
    },
    filePublicId: {
      type: String,
      required: [true, "Cloudinary public ID is required"],
      trim: true,
    },
    fileName: {
      type: String,
      required: [true, "File name is required"],
      trim: true,
    },
    fileSize: {
      type: Number,
      min: [0, "File size cannot be negative"],
    },
    mimeType: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    deactivatedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

resourceSchema.index({ subject: 1, academicSession: 1, isActive: 1, createdAt: -1 });
resourceSchema.index({ department: 1, academicSession: 1, semester: 1, isActive: 1 });
resourceSchema.index({ uploadedBy: 1, isActive: 1 });

export const Resource: Model<IResource> =
  (models.Resource as Model<IResource>) ||
  model<IResource>("Resource", resourceSchema);
