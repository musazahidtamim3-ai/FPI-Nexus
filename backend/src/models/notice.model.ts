import { Document, Model, Schema, Types, model, models } from "mongoose";
import { Semester, USER_ROLES, UserRole } from "./common";

export interface INotice extends Document {
  title: string;
  content: string;
  targetRoles: UserRole[];
  department?: Types.ObjectId;
  semester?: Semester;
  academicSession?: Types.ObjectId;
  isPublished: boolean;
  publishedAt?: Date;
  expiresAt?: Date;
  createdBy: Types.ObjectId;
  isActive: boolean;
  deactivatedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const noticeSchema = new Schema<INotice>(
  {
    title: {
      type: String,
      required: [true, "Notice title is required"],
      trim: true,
      maxlength: [200, "Notice title cannot exceed 200 characters"],
    },
    content: {
      type: String,
      required: [true, "Notice content is required"],
      trim: true,
      maxlength: [5000, "Notice content cannot exceed 5000 characters"],
    },
    targetRoles: {
      type: [
        {
          type: String,
          enum: {
            values: USER_ROLES,
            message: "Target role must be admin, teacher, or student",
          },
        },
      ],
      required: [true, "At least one target role is required"],
      validate: {
        validator: (roles: UserRole[]) => roles.length > 0,
        message: "At least one target role is required",
      },
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: "Department",
    },
    semester: {
      type: Number,
      min: [1, "Semester must be between 1 and 8"],
      max: [8, "Semester must be between 1 and 8"],
      validate: {
        validator: (value: number | undefined) =>
          value === undefined || Number.isInteger(value),
        message: "Semester must be an integer",
      },
    },
    academicSession: {
      type: Schema.Types.ObjectId,
      ref: "AcademicSession",
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
    publishedAt: {
      type: Date,
    },
    expiresAt: {
      type: Date,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "CreatedBy admin user is required"],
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

noticeSchema.index({ isPublished: 1, isActive: 1, publishedAt: -1 });
noticeSchema.index({ targetRoles: 1, department: 1, semester: 1, isPublished: 1, isActive: 1 });
noticeSchema.index({ academicSession: 1, isPublished: 1, isActive: 1 });

export const Notice: Model<INotice> =
  (models.Notice as Model<INotice>) || model<INotice>("Notice", noticeSchema);
