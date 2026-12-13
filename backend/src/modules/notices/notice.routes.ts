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
  publish,
  unpublish,
  update,
  updateStatus,
} from "./notice.controller";
import {
  createNoticeSchema,
  listNoticesQuerySchema,
  noticeStatusSchema,
  updateNoticeSchema,
} from "./notice.validation";

const noticeRouter = Router();

noticeRouter.use(authenticate, authorize("admin"));

noticeRouter.get("/", validate({ query: listNoticesQuerySchema }), getAll);
noticeRouter.post("/", validate({ body: createNoticeSchema }), create);
noticeRouter.get("/:id", validate({ params: idParamsSchema }), getOne);
noticeRouter.patch(
  "/:id",
  validate({ params: idParamsSchema, body: updateNoticeSchema }),
  update
);
noticeRouter.patch(
  "/:id/publish",
  validate({ params: idParamsSchema }),
  publish
);
noticeRouter.patch(
  "/:id/unpublish",
  validate({ params: idParamsSchema }),
  unpublish
);
noticeRouter.patch(
  "/:id/deactivate",
  validate({ params: idParamsSchema }),
  deactivate
);
noticeRouter.patch(
  "/:id/status",
  validate({ params: idParamsSchema, body: noticeStatusSchema }),
  updateStatus
);

export { noticeRouter };
