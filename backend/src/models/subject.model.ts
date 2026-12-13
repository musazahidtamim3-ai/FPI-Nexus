import { Document, Model, Schema, Types, model, models } from "mongoose";
import { Semester, semesterFieldDefinition } from "./common";

export interface ISubject extends Document {
  name: string;
  code: string;
  department: Types.ObjectId;
  semester: Semester;
  credits: number;
  description?: string;
  isActive: boolean;
  deactivatedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const subjectSchema = new Schema<ISubject>(
  {
    name: {
      type: String,
      required: [true, "Subject name is required"],
      trim: true,
      maxlength: [150, "Subject name cannot exceed 150 characters"],
    },
    code: {
      type: String,
      required: [true, "Subject code is required"],
      uppercase: true,
      trim: true,
      maxlength: [30, "Subject code cannot exceed 30 characters"],
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: "Department",
      required: [true, "Department is required"],
    },
    semester: semesterFieldDefinition,
    credits: {
      type: Number,
      required: [true, "Subject credits are required"],
      min: [0.5, "Credits must be at least 0.5"],
      max: [10, "Credits cannot exceed 10"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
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

subjectSchema.index({ code: 1, department: 1 }, { unique: true });
subjectSchema.index({ department: 1, semester: 1, isActive: 1 });

export const Subject: Model<ISubject> =
  (models.Subject as Model<ISubject>) || model<ISubject>("Subject", subjectSchema);
