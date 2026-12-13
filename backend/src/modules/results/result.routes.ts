import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { authorize } from "../../middlewares/rbac.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { idParamsSchema } from "../../utils/pagination";
import { create, createBulk, getAll, update } from "./result.controller";
import {
  bulkCreateResultsSchema,
  createResultSchema,
  listResultsQuerySchema,
  updateResultSchema,
} from "./result.validation";

const teacherResultRouter = Router();

teacherResultRouter.use(authenticate, authorize("teacher"));

teacherResultRouter.get(
  "/",
  validate({ query: listResultsQuerySchema }),
  getAll
);
teacherResultRouter.post(
  "/",
  validate({ body: createResultSchema }),
  create
);
teacherResultRouter.post(
  "/bulk",
  validate({ body: bulkCreateResultsSchema }),
  createBulk
);
teacherResultRouter.patch(
  "/:id",
  validate({ params: idParamsSchema, body: updateResultSchema }),
  update
);

export { teacherResultRouter };
