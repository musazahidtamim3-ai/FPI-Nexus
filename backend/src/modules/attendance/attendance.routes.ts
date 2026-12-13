import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { authorize } from "../../middlewares/rbac.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { idParamsSchema } from "../../utils/pagination";
import { create, getHistory, getOne } from "./attendance.controller";
import {
  listAttendanceQuerySchema,
  submitAttendanceSchema,
} from "./attendance.validation";

const teacherAttendanceRouter = Router();

teacherAttendanceRouter.use(authenticate, authorize("teacher"));

teacherAttendanceRouter.get(
  "/",
  validate({ query: listAttendanceQuerySchema }),
  getHistory
);
teacherAttendanceRouter.post(
  "/",
  validate({ body: submitAttendanceSchema }),
  create
);
teacherAttendanceRouter.get("/:id", validate({ params: idParamsSchema }), getOne);

export { teacherAttendanceRouter };
