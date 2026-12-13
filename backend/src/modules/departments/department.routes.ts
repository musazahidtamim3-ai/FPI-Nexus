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
} from "./department.controller";
import {
  createDepartmentSchema,
  departmentStatusSchema,
  listDepartmentsQuerySchema,
  updateDepartmentSchema,
} from "./department.validation";

const departmentRouter = Router();

departmentRouter.use(authenticate, authorize("admin"));

departmentRouter.get("/", validate({ query: listDepartmentsQuerySchema }), getAll);
departmentRouter.post("/", validate({ body: createDepartmentSchema }), create);
departmentRouter.get("/:id", validate({ params: idParamsSchema }), getOne);
departmentRouter.patch(
  "/:id",
  validate({ params: idParamsSchema, body: updateDepartmentSchema }),
  update
);
departmentRouter.patch(
  "/:id/deactivate",
  validate({ params: idParamsSchema }),
  deactivate
);
departmentRouter.patch(
  "/:id/status",
  validate({ params: idParamsSchema, body: departmentStatusSchema }),
  updateStatus
);

export { departmentRouter };
