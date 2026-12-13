import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { authorize } from "../../middlewares/rbac.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { idParamsSchema } from "../../utils/pagination";
import {
  create,
  deactivate,
  getAll,
  getOne,
  update,
  updateStatus,
} from "./teacher.controller";
import {
  createTeacherSchema,
  listTeachersQuerySchema,
  teacherStatusSchema,
  updateTeacherSchema,
} from "./teacher.validation";

const teacherRouter = Router();

teacherRouter.use(authenticate, authorize("admin"));

teacherRouter.get("/", validate({ query: listTeachersQuerySchema }), getAll);
teacherRouter.post("/", validate({ body: createTeacherSchema }), create);
teacherRouter.get("/:id", validate({ params: idParamsSchema }), getOne);
teacherRouter.patch(
  "/:id",
  validate({ params: idParamsSchema, body: updateTeacherSchema }),
  update
);
teacherRouter.patch(
  "/:id/deactivate",
  validate({ params: idParamsSchema }),
  deactivate
);
teacherRouter.patch(
  "/:id/status",
  validate({ params: idParamsSchema, body: teacherStatusSchema }),
  updateStatus
);

export { teacherRouter };
