import { Document, Model, Schema, Types, model, models } from "mongoose";

export interface ITeacher extends Document {
  user: Types.ObjectId;
  teacherId: string;
  department: Types.ObjectId;
  employeeId: string;
  designation: string;
  qualification?: string;
  joiningDate?: Date;
  isActive: boolean;
  deactivatedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const teacherSchema = new Schema<ITeacher>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
      unique: true,
    },
    teacherId: {
      type: String,
      required: [true, "Teacher ID is required"],
      unique: true,
      immutable: true,
      trim: true,
      maxlength: [40, "Teacher ID cannot exceed 40 characters"],
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: "Department",
      required: [true, "Department is required"],
    },
    employeeId: {
      type: String,
      required: [true, "Employee ID is required"],
      unique: true,
      trim: true,
      maxlength: [40, "Employee ID cannot exceed 40 characters"],
    },
    designation: {
      type: String,
      required: [true, "Designation is required"],
      trim: true,
      maxlength: [80, "Designation cannot exceed 80 characters"],
    },
    qualification: {
      type: String,
      trim: true,
      maxlength: [150, "Qualification cannot exceed 150 characters"],
    },
    joiningDate: {
      type: Date,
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

teacherSchema.index({ department: 1, isActive: 1 });

export const Teacher: Model<ITeacher> =
  (models.Teacher as Model<ITeacher>) || model<ITeacher>("Teacher", teacherSchema);
