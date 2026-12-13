import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { authorize } from "../../middlewares/rbac.middleware";
import { uploadMaterialFile } from "../../middlewares/upload.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { idParamsSchema } from "../../utils/pagination";
import { getAll, remove, update, upload } from "./material.controller";
import {
  createMaterialSchema,
  listMaterialsQuerySchema,
  updateMaterialSchema,
} from "./material.validation";

const teacherMaterialRouter = Router();

teacherMaterialRouter.use(authenticate, authorize("teacher"));

teacherMaterialRouter.get(
  "/",
  validate({ query: listMaterialsQuerySchema }),
  getAll
);
teacherMaterialRouter.post(
  "/",
  uploadMaterialFile.single("file"),
  validate({ body: createMaterialSchema }),
  upload
);
teacherMaterialRouter.patch(
  "/:id",
  validate({ params: idParamsSchema, body: updateMaterialSchema }),
  update
);
teacherMaterialRouter.delete(
  "/:id",
  validate({ params: idParamsSchema }),
  remove
);

export { teacherMaterialRouter };
