import { Document, Model, Schema, Types, model, models } from "mongoose";
import {
  EXAM_TYPES,
  ExamType,
  Semester,
  semesterFieldDefinition,
} from "./common";

export interface IExamSubject {
  subject: Types.ObjectId;
  totalMarks: number;
  passMarks: number;
  durationMinutes?: number;
  examDate?: Date;
}

export interface IExam extends Document {
  title: string;
  examType: ExamType;
  department: Types.ObjectId;
  academicSession: Types.ObjectId;
  semester: Semester;
  durationMinutes?: number;
  subjects: IExamSubject[];
  startDate: Date;
  endDate: Date;
  createdBy: Types.ObjectId;
  isActive: boolean;
  deactivatedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const examSubjectSchema = new Schema<IExamSubject>(
  {
    subject: {
      type: Schema.Types.ObjectId,
      ref: "Subject",
      required: [true, "Subject reference is required"],
    },
    totalMarks: {
      type: Number,
      required: [true, "Total marks is required"],
      min: [1, "Total marks must be at least 1"],
    },
    passMarks: {
      type: Number,
      required: [true, "Pass marks is required"],
      min: [0, "Pass marks cannot be negative"],
    },
    durationMinutes: {
      type: Number,
      min: [15, "Duration must be at least 15 minutes"],
      max: [600, "Duration cannot exceed 600 minutes"],
    },
    examDate: {
      type: Date,
    },
  },
  { _id: false }
);

const examSchema = new Schema<IExam>(
  {
    title: {
      type: String,
      required: [true, "Exam title is required"],
      trim: true,
      maxlength: [150, "Exam title cannot exceed 150 characters"],
    },
    examType: {
      type: String,
      enum: {
        values: EXAM_TYPES,
        message: "Invalid exam type",
      },
      required: [true, "Exam type is required"],
      default: "final",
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
    durationMinutes: {
      type: Number,
      min: [15, "Duration must be at least 15 minutes"],
      max: [600, "Duration cannot exceed 600 minutes"],
    },
    subjects: {
      type: [examSubjectSchema],
      required: [true, "At least one exam subject is required"],
      validate: [
        {
          validator: (items: IExamSubject[]) => items.length > 0,
          message: "At least one exam subject is required",
        },
        {
          validator: (items: IExamSubject[]) => {
            const ids = items.map((item) => item.subject.toString());
            return new Set(ids).size === ids.length;
          },
          message: "Duplicate subjects are not allowed in an exam",
        },
      ],
    },
    startDate: {
      type: Date,
      required: [true, "Exam start date is required"],
    },
    endDate: {
      type: Date,
      required: [true, "Exam end date is required"],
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

examSubjectSchema.pre("validate", function () {
  if (
    this.totalMarks !== undefined &&
    this.passMarks !== undefined &&
    this.passMarks > this.totalMarks
  ) {
    this.invalidate("passMarks", "Pass marks cannot exceed total marks");
  }
});

examSchema.pre("validate", function () {
  if (this.startDate && this.endDate && this.endDate < this.startDate) {
    this.invalidate("endDate", "Exam end date must be on or after start date");
  }
});

examSchema.index(
  { title: 1, department: 1, academicSession: 1, semester: 1 },
  { unique: true, partialFilterExpression: { isActive: true } }
);
examSchema.index({ department: 1, academicSession: 1, semester: 1, startDate: 1, isActive: 1 });

export const Exam: Model<IExam> =
  (models.Exam as Model<IExam>) || model<IExam>("Exam", examSchema);
