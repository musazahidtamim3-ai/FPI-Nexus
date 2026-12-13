import { Document, Model, Schema, Types, model, models } from "mongoose";
import {
  ATTENDANCE_STATUSES,
  AttendanceStatus,
  Semester,
  semesterFieldDefinition,
} from "./common";

export interface IAttendanceRecord {
  student: Types.ObjectId;
  status: AttendanceStatus;
  remarks?: string;
}

export interface IAttendance extends Document {
  subject: Types.ObjectId;
  teacher: Types.ObjectId;
  department: Types.ObjectId;
  academicSession: Types.ObjectId;
  semester: Semester;
  date: Date;
  records: IAttendanceRecord[];
  isActive: boolean;
  deactivatedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const attendanceRecordSchema = new Schema<IAttendanceRecord>(
  {
    student: {
      type: Schema.Types.ObjectId,
      ref: "Student",
      required: [true, "Student reference is required"],
    },
    status: {
      type: String,
      enum: {
        values: ATTENDANCE_STATUSES,
        message: "Attendance status must be present, absent, or late",
      },
      required: [true, "Attendance status is required"],
    },
    remarks: {
      type: String,
      trim: true,
      maxlength: [200, "Remarks cannot exceed 200 characters"],
    },
  },
  { _id: false }
);

const attendanceSchema = new Schema<IAttendance>(
  {
    subject: {
      type: Schema.Types.ObjectId,
      ref: "Subject",
      required: [true, "Subject is required"],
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
    date: {
      type: Date,
      required: [true, "Attendance date is required"],
    },
    records: {
      type: [attendanceRecordSchema],
      required: [true, "Attendance records are required"],
      validate: [
        {
          validator: (records: IAttendanceRecord[]) => records.length > 0,
          message: "At least one student attendance record is required",
        },
        {
          validator: (records: IAttendanceRecord[]) => {
            const ids = records.map((r) => r.student.toString());
            return new Set(ids).size === ids.length;
          },
          message: "Duplicate student entries are not allowed in attendance records",
        },
      ],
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

attendanceSchema.pre("validate", function () {
  if (this.date instanceof Date && !Number.isNaN(this.date.getTime())) {
    this.date = new Date(
      Date.UTC(
        this.date.getUTCFullYear(),
        this.date.getUTCMonth(),
        this.date.getUTCDate()
      )
    );
  }
});

attendanceSchema.index(
  { subject: 1, academicSession: 1, date: 1 },
  { unique: true }
);
attendanceSchema.index({ department: 1, academicSession: 1, semester: 1, date: -1 });
attendanceSchema.index({ "records.student": 1, date: -1 });
attendanceSchema.index({ teacher: 1, date: -1 });

export const Attendance: Model<IAttendance> =
  (models.Attendance as Model<IAttendance>) ||
  model<IAttendance>("Attendance", attendanceSchema);
