import cookieParser from "cookie-parser";
import cors from "cors";
import express, { Application } from "express";
import { env } from "./config/env";
import { errorHandler } from "./middlewares/error.middleware";
import { notFoundHandler } from "./middlewares/notFound.middleware";
import { adminAnalyticsRouter } from "./modules/adminAnalytics/adminAnalytics.routes";
import { authRouter } from "./modules/auth/auth.routes";
import { departmentRouter } from "./modules/departments/department.routes";
import { examRouter } from "./modules/exams/exam.routes";
import { noticeRouter } from "./modules/notices/notice.routes";
import { routineRouter } from "./modules/routines/routine.routes";
import { sessionRouter } from "./modules/sessions/session.routes";
import { studentRouter } from "./modules/students/student.routes";
import { subjectRouter } from "./modules/subjects/subject.routes";
import { teacherAssignmentRouter } from "./modules/teacherAssignments/teacherAssignment.routes";
import { teacherPortalRouter } from "./modules/teacherPortal/teacherPortal.routes";
import { teacherRouter } from "./modules/teachers/teacher.routes";
import { userRouter } from "./modules/users/user.routes";
import { healthRouter } from "./routes/health.routes";
import { studentPortalRouter } from "./modules/studentPortal/studentPortal.routes";

const app: Application = express();

const allowedOrigins = env.CORS_ORIGIN.split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/api/v1/health", healthRouter);
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/analytics/admin", adminAnalyticsRouter);
app.use("/api/v1/users", userRouter);
app.use("/api/v1/departments", departmentRouter);
app.use("/api/v1/sessions", sessionRouter);
app.use("/api/v1/subjects", subjectRouter);
app.use("/api/v1/students", studentRouter);
app.use("/api/v1/teachers", teacherRouter);
app.use("/api/v1/teacher", teacherPortalRouter);
app.use("/api/v1/teacher-assignments", teacherAssignmentRouter);
app.use("/api/v1/routines", routineRouter);
app.use("/api/v1/notices", noticeRouter);
app.use("/api/v1/exams", examRouter);
app.use("/api/v1/student", studentPortalRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export { app };
