import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { authorize } from "../../middlewares/rbac.middleware";
import { validate } from "../../middlewares/validate.middleware";
import {
  attendanceAnalytics,
  overview,
  performanceAnalytics,
} from "./adminAnalytics.controller";
import {
  adminAttendanceAnalyticsQuerySchema,
  adminPerformanceAnalyticsQuerySchema,
} from "./adminAnalytics.validation";

const adminAnalyticsRouter = Router();

adminAnalyticsRouter.use(authenticate, authorize("admin"));

adminAnalyticsRouter.get("/overview", overview);
adminAnalyticsRouter.get(
  "/attendance",
  validate({ query: adminAttendanceAnalyticsQuerySchema }),
  attendanceAnalytics
);
adminAnalyticsRouter.get(
  "/performance",
  validate({ query: adminPerformanceAnalyticsQuerySchema }),
  performanceAnalytics
);

export { adminAnalyticsRouter };
