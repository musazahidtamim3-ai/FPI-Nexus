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
} from "./exam.controller";
import {
  createExamSchema,
  examStatusSchema,
  listExamsQuerySchema,
  updateExamSchema,
} from "./exam.validation";

const examRouter = Router();

examRouter.use(authenticate, authorize("admin"));

examRouter.get("/", validate({ query: listExamsQuerySchema }), getAll);
examRouter.post("/", validate({ body: createExamSchema }), create);
examRouter.get("/:id", validate({ params: idParamsSchema }), getOne);
examRouter.patch(
  "/:id",
  validate({ params: idParamsSchema, body: updateExamSchema }),
  update
);
examRouter.patch(
  "/:id/deactivate",
  validate({ params: idParamsSchema }),
  deactivate
);
examRouter.patch(
  "/:id/status",
  validate({ params: idParamsSchema, body: examStatusSchema }),
  updateStatus
);

export { examRouter };
