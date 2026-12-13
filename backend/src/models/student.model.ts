import { Document, Model, Schema, Types, model, models } from "mongoose";
import { Semester, semesterFieldDefinition } from "./common";

export interface IStudent extends Document {
  user: Types.ObjectId;
  studentId: string;
  department: Types.ObjectId;
  academicSession: Types.ObjectId;
  semester: Semester;
  rollNumber: string;
  registrationNumber: string;
  guardianName?: string;
  guardianPhone?: string;
  address?: string;
  isActive: boolean;
  deactivatedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const studentSchema = new Schema<IStudent>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
      unique: true,
    },
    studentId: {
      type: String,
      required: [true, "Student ID is required"],
      unique: true,
      immutable: true,
      trim: true,
      maxlength: [40, "Student ID cannot exceed 40 characters"],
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
    rollNumber: {
      type: String,
      required: [true, "Roll number is required"],
      unique: true,
      trim: true,
      maxlength: [40, "Roll number cannot exceed 40 characters"],
    },
    registrationNumber: {
      type: String,
      required: [true, "Registration number is required"],
      unique: true,
      trim: true,
      maxlength: [40, "Registration number cannot exceed 40 characters"],
    },
    guardianName: {
      type: String,
      trim: true,
      maxlength: [100, "Guardian name cannot exceed 100 characters"],
    },
    guardianPhone: {
      type: String,
      trim: true,
      maxlength: [30, "Guardian phone cannot exceed 30 characters"],
    },
    address: {
      type: String,
      trim: true,
      maxlength: [300, "Address cannot exceed 300 characters"],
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

studentSchema.index({ department: 1, academicSession: 1, semester: 1, isActive: 1 });
studentSchema.index({ academicSession: 1, isActive: 1 });

export const Student: Model<IStudent> =
  (models.Student as Model<IStudent>) || model<IStudent>("Student", studentSchema);
