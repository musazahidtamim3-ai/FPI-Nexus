import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { authorize } from "../../middlewares/rbac.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { teacherAttendanceRouter } from "../attendance/attendance.routes";
import { teacherMaterialRouter } from "../materials/material.routes";
import { teacherResultRouter } from "../results/result.routes";
import {
  assignedExams,
  assignedSubjectStudents,
  assignedSubjects,
  ownRoutine,
  performanceAnalytics,
  relevantNotices,
} from "./teacherPortal.controller";
import {
  listAssignedSubjectStudentsQuerySchema,
  listAssignedSubjectsQuerySchema,
  listTeacherExamsQuerySchema,
  listTeacherNoticesQuerySchema,
  listTeacherRoutineQuerySchema,
  subjectIdParamsSchema,
  teacherAnalyticsQuerySchema,
} from "./teacherPortal.validation";

const teacherPortalRouter = Router();

teacherPortalRouter.use(authenticate, authorize("teacher"));

teacherPortalRouter.get(
  "/subjects",
  validate({ query: listAssignedSubjectsQuerySchema }),
  assignedSubjects
);
teacherPortalRouter.get(
  "/subjects/:subjectId/students",
  validate({
    params: subjectIdParamsSchema,
    query: listAssignedSubjectStudentsQuerySchema,
  }),
  assignedSubjectStudents
);
teacherPortalRouter.get(
  "/routine",
  validate({ query: listTeacherRoutineQuerySchema }),
  ownRoutine
);
teacherPortalRouter.get(
  "/notices",
  validate({ query: listTeacherNoticesQuerySchema }),
  relevantNotices
);
teacherPortalRouter.get(
  "/exams",
  validate({ query: listTeacherExamsQuerySchema }),
  assignedExams
);
teacherPortalRouter.get(
  "/analytics",
  validate({ query: teacherAnalyticsQuerySchema }),
  performanceAnalytics
);

teacherPortalRouter.use("/attendance", teacherAttendanceRouter);
teacherPortalRouter.use("/materials", teacherMaterialRouter);
teacherPortalRouter.use("/results", teacherResultRouter);

export { teacherPortalRouter };
