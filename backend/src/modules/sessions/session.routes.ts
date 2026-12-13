import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { authorize } from "../../middlewares/rbac.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { idParamsSchema } from "../../utils/pagination";
import {
  create,
  deactivate,
  getAll,
  getCurrent,
  getOne,
  makeCurrent,
  update,
  updateStatus,
} from "./session.controller";
import {
  createSessionSchema,
  listSessionsQuerySchema,
  sessionStatusSchema,
  updateSessionSchema,
} from "./session.validation";

const sessionRouter = Router();

sessionRouter.use(authenticate, authorize("admin"));

sessionRouter.get("/", validate({ query: listSessionsQuerySchema }), getAll);
sessionRouter.get("/current", getCurrent);
sessionRouter.post("/", validate({ body: createSessionSchema }), create);
sessionRouter.get("/:id", validate({ params: idParamsSchema }), getOne);
sessionRouter.patch(
  "/:id",
  validate({ params: idParamsSchema, body: updateSessionSchema }),
  update
);
sessionRouter.patch(
  "/:id/set-current",
  validate({ params: idParamsSchema }),
  makeCurrent
);
sessionRouter.patch(
  "/:id/deactivate",
  validate({ params: idParamsSchema }),
  deactivate
);
sessionRouter.patch(
  "/:id/status",
  validate({ params: idParamsSchema, body: sessionStatusSchema }),
  updateStatus
);

export { sessionRouter };
