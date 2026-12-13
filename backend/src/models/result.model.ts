import { Document, Model, Schema, Types, model, models } from "mongoose";
import { calculateGradeAndGpa } from "../utils/grading";
import { Semester, semesterFieldDefinition } from "./common";

export interface IResult extends Document {
  exam: Types.ObjectId;
  subject: Types.ObjectId;
  student: Types.ObjectId;
  teacher: Types.ObjectId;
  department: Types.ObjectId;
  academicSession: Types.ObjectId;
  semester: Semester;
  obtainedMarks: number;
  totalMarks: number;
  percentage: number;
  grade: string;
  gradePoint: number;
  isPassed: boolean;
  remarks?: string;
  isPublished: boolean;
  publishedAt: Date;
  isActive: boolean;
  deactivatedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const resultSchema = new Schema<IResult>(
  {
    exam: {
      type: Schema.Types.ObjectId,
      ref: "Exam",
      required: [true, "Exam is required"],
    },
    subject: {
      type: Schema.Types.ObjectId,
      ref: "Subject",
      required: [true, "Subject is required"],
    },
    student: {
      type: Schema.Types.ObjectId,
      ref: "Student",
      required: [true, "Student is required"],
    },
    teacher: {
      type: Schema.Types.ObjectId,
      ref: "Teacher",
      required: [true, "Teacher is required"],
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
    obtainedMarks: {
      type: Number,
      required: [true, "Obtained marks is required"],
      min: [0, "Obtained marks cannot be negative"],
    },
    totalMarks: {
      type: Number,
      required: [true, "Total marks is required"],
      min: [1, "Total marks must be at least 1"],
    },
    percentage: {
      type: Number,
      min: [0, "Percentage cannot be negative"],
      max: [100, "Percentage cannot exceed 100"],
    },
    grade: {
      type: String,
      trim: true,
    },
    gradePoint: {
      type: Number,
      min: [0, "Grade point cannot be negative"],
      max: [4, "Grade point cannot exceed 4"],
    },
    isPassed: {
      type: Boolean,
    },
    remarks: {
      type: String,
      trim: true,
      maxlength: [200, "Remarks cannot exceed 200 characters"],
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    publishedAt: {
      type: Date,
      default: Date.now,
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

resultSchema.pre("validate", function () {
  if (
    this.totalMarks !== undefined &&
    this.obtainedMarks !== undefined &&
    this.obtainedMarks > this.totalMarks
  ) {
    this.invalidate("obtainedMarks", "Obtained marks cannot exceed total marks");
  }

  if (
    this.totalMarks !== undefined &&
    this.obtainedMarks !== undefined &&
    this.obtainedMarks <= this.totalMarks &&
    (this.percentage === undefined ||
      this.grade === undefined ||
      this.gradePoint === undefined ||
      this.isPassed === undefined)
  ) {
    const evaluated = calculateGradeAndGpa(this.obtainedMarks, this.totalMarks);
    this.percentage = evaluated.percentage;
    this.grade = evaluated.grade;
    this.gradePoint = evaluated.gradePoint;
    this.isPassed = evaluated.isPassed;
  }
});

resultSchema.index(
  { exam: 1, subject: 1, student: 1 },
  { unique: true }
);
resultSchema.index({ student: 1, academicSession: 1, semester: 1, isPublished: 1, isActive: 1 });
resultSchema.index({ exam: 1, subject: 1, isActive: 1 });
resultSchema.index({ teacher: 1, academicSession: 1 });
resultSchema.index({ department: 1, academicSession: 1, semester: 1 });

export const Result: Model<IResult> =
  (models.Result as Model<IResult>) || model<IResult>("Result", resultSchema);
