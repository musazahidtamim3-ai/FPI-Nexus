import { Document, Model, Schema, model, models } from "mongoose";

export interface IAcademicSession extends Document {
  name: string;
  startDate: Date;
  endDate: Date;
  isCurrent: boolean;
  isActive: boolean;
  deactivatedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const academicSessionSchema = new Schema<IAcademicSession>(
  {
    name: {
      type: String,
      required: [true, "Academic session name is required"],
      unique: true,
      trim: true,
      maxlength: [50, "Session name cannot exceed 50 characters"],
    },
    startDate: {
      type: Date,
      required: [true, "Session start date is required"],
    },
    endDate: {
      type: Date,
      required: [true, "Session end date is required"],
    },
    isCurrent: {
      type: Boolean,
      default: false,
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

academicSessionSchema.pre("validate", function () {
  if (this.startDate && this.endDate && this.endDate <= this.startDate) {
    this.invalidate("endDate", "Session end date must be after start date");
  }
});

academicSessionSchema.index({ isCurrent: 1, isActive: 1 });
academicSessionSchema.index({ startDate: -1 });

export const AcademicSession: Model<IAcademicSession> =
  (models.AcademicSession as Model<IAcademicSession>) ||
  model<IAcademicSession>("AcademicSession", academicSessionSchema);
