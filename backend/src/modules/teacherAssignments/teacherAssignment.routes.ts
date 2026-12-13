import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { authorize } from "../../middlewares/rbac.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { idParamsSchema } from "../../utils/pagination";
import {
  create,
  getAll,
  getOne,
  remove,
  update,
} from "./teacherAssignment.controller";
import {
  createTeacherAssignmentSchema,
  listTeacherAssignmentsQuerySchema,
  updateTeacherAssignmentSchema,
} from "./teacherAssignment.validation";

const teacherAssignmentRouter = Router();

teacherAssignmentRouter.use(authenticate, authorize("admin"));

teacherAssignmentRouter.get(
  "/",
  validate({ query: listTeacherAssignmentsQuerySchema }),
  getAll
);
teacherAssignmentRouter.post(
  "/",
  validate({ body: createTeacherAssignmentSchema }),
  create
);
teacherAssignmentRouter.get(
  "/:id",
  validate({ params: idParamsSchema }),
  getOne
);
teacherAssignmentRouter.patch(
  "/:id",
  validate({ params: idParamsSchema, body: updateTeacherAssignmentSchema }),
  update
);
teacherAssignmentRouter.patch(
  "/:id/deactivate",
  validate({ params: idParamsSchema }),
  remove
);
teacherAssignmentRouter.delete(
  "/:id",
  validate({ params: idParamsSchema }),
  remove
);

export { teacherAssignmentRouter };
