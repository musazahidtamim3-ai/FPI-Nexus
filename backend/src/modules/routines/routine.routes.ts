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
} from "./routine.controller";
import {
  createRoutineSchema,
  listRoutinesQuerySchema,
  routineStatusSchema,
  updateRoutineSchema,
} from "./routine.validation";

const routineRouter = Router();

routineRouter.use(authenticate, authorize("admin"));

routineRouter.get("/", validate({ query: listRoutinesQuerySchema }), getAll);
routineRouter.post("/", validate({ body: createRoutineSchema }), create);
routineRouter.get("/:id", validate({ params: idParamsSchema }), getOne);
routineRouter.patch(
  "/:id",
  validate({ params: idParamsSchema, body: updateRoutineSchema }),
  update
);
routineRouter.patch(
  "/:id/deactivate",
  validate({ params: idParamsSchema }),
  deactivate
);
routineRouter.patch(
  "/:id/status",
  validate({ params: idParamsSchema, body: routineStatusSchema }),
  updateStatus
);

export { routineRouter };
