import { Document, Model, Schema, Types, model, models } from "mongoose";
import { Semester, semesterFieldDefinition } from "./common";

export interface ITeacherAssignment extends Document {
  teacher: Types.ObjectId;
  subject: Types.ObjectId;
  department: Types.ObjectId;
  academicSession: Types.ObjectId;
  semester: Semester;
  assignedBy: Types.ObjectId;
  isActive: boolean;
  deactivatedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const teacherAssignmentSchema = new Schema<ITeacherAssignment>(
  {
    teacher: {
      type: Schema.Types.ObjectId,
      ref: "Teacher",
      required: [true, "Teacher is required"],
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
    assignedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "AssignedBy admin user is required"],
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

teacherAssignmentSchema.index(
  { teacher: 1, subject: 1, academicSession: 1 },
  { unique: true, partialFilterExpression: { isActive: true } }
);
teacherAssignmentSchema.index({ subject: 1, academicSession: 1, isActive: 1 });
teacherAssignmentSchema.index({ teacher: 1, academicSession: 1, isActive: 1 });
teacherAssignmentSchema.index({ department: 1, academicSession: 1, semester: 1 });

export const TeacherAssignment: Model<ITeacherAssignment> =
  (models.TeacherAssignment as Model<ITeacherAssignment>) ||
  model<ITeacherAssignment>("TeacherAssignment", teacherAssignmentSchema);
