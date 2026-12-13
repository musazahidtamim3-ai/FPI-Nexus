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
} from "./subject.controller";
import {
  createSubjectSchema,
  listSubjectsQuerySchema,
  subjectStatusSchema,
  updateSubjectSchema,
} from "./subject.validation";

const subjectRouter = Router();

subjectRouter.use(authenticate, authorize("admin"));

subjectRouter.get("/", validate({ query: listSubjectsQuerySchema }), getAll);
subjectRouter.post("/", validate({ body: createSubjectSchema }), create);
subjectRouter.get("/:id", validate({ params: idParamsSchema }), getOne);
subjectRouter.patch(
  "/:id",
  validate({ params: idParamsSchema, body: updateSubjectSchema }),
  update
);
subjectRouter.patch(
  "/:id/deactivate",
  validate({ params: idParamsSchema }),
  deactivate
);
subjectRouter.patch(
  "/:id/status",
  validate({ params: idParamsSchema, body: subjectStatusSchema }),
  updateStatus
);

export { subjectRouter };
