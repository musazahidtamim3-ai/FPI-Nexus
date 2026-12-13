import { Document, Model, Schema, Types, model, models } from "mongoose";
import { DAYS_OF_WEEK, DayOfWeek, Semester, semesterFieldDefinition } from "./common";

const TIME_24H_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

export interface IRoutine extends Document {
  department: Types.ObjectId;
  academicSession: Types.ObjectId;
  semester: Semester;
  subject: Types.ObjectId;
  teacher: Types.ObjectId;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
  room: string;
  createdBy: Types.ObjectId;
  isActive: boolean;
  deactivatedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const routineSchema = new Schema<IRoutine>(
  {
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
    dayOfWeek: {
      type: String,
      enum: {
        values: DAYS_OF_WEEK,
        message: "Invalid day of week",
      },
      required: [true, "Day of week is required"],
    },
    startTime: {
      type: String,
      required: [true, "Start time is required"],
      trim: true,
      match: [TIME_24H_REGEX, "Start time must be in HH:MM (24-hour) format"],
    },
    endTime: {
      type: String,
      required: [true, "End time is required"],
      trim: true,
      match: [TIME_24H_REGEX, "End time must be in HH:MM (24-hour) format"],
    },
    room: {
      type: String,
      required: [true, "Room is required"],
      trim: true,
      maxlength: [40, "Room cannot exceed 40 characters"],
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

routineSchema.pre("validate", function () {
  if (this.startTime && this.endTime && this.endTime <= this.startTime) {
    this.invalidate("endTime", "End time must be after start time");
  }
});

routineSchema.index(
  { department: 1, academicSession: 1, semester: 1, dayOfWeek: 1, startTime: 1 },
  { unique: true, partialFilterExpression: { isActive: true } }
);
routineSchema.index(
  { teacher: 1, academicSession: 1, dayOfWeek: 1, startTime: 1 },
  { unique: true, partialFilterExpression: { isActive: true } }
);
routineSchema.index({ teacher: 1, isActive: 1 });
routineSchema.index({ academicSession: 1, dayOfWeek: 1, room: 1, isActive: 1 });
routineSchema.index({ department: 1, academicSession: 1, semester: 1, dayOfWeek: 1, isActive: 1 });

export const Routine: Model<IRoutine> =
  (models.Routine as Model<IRoutine>) || model<IRoutine>("Routine", routineSchema);
