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
} from "./student.controller";
import {
  createStudentSchema,
  listStudentsQuerySchema,
  studentStatusSchema,
  updateStudentSchema,
} from "./student.validation";

const studentRouter = Router();

studentRouter.use(authenticate, authorize("admin"));

studentRouter.get("/", validate({ query: listStudentsQuerySchema }), getAll);
studentRouter.post("/", validate({ body: createStudentSchema }), create);
studentRouter.get("/:id", validate({ params: idParamsSchema }), getOne);
studentRouter.patch(
  "/:id",
  validate({ params: idParamsSchema, body: updateStudentSchema }),
  update
);
studentRouter.patch(
  "/:id/deactivate",
  validate({ params: idParamsSchema }),
  deactivate
);
studentRouter.patch(
  "/:id/status",
  validate({ params: idParamsSchema, body: studentStatusSchema }),
  updateStatus
);

export { studentRouter };
