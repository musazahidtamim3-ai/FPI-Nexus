import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { authorize } from "../../middlewares/rbac.middleware";
import { validate } from "../../middlewares/validate.middleware";
import {
  changeUserRole,
  changeUserStatus,
  createUser,
  getUser,
  getUsers,
} from "./user.controller";
import {
  createUserSchema,
  listUsersQuerySchema,
  updateUserRoleSchema,
  updateUserStatusSchema,
  userIdParamsSchema,
} from "./user.validation";

const userRouter = Router();

userRouter.use(authenticate, authorize("admin"));

userRouter.get("/", validate({ query: listUsersQuerySchema }), getUsers);
userRouter.post("/", validate({ body: createUserSchema }), createUser);
userRouter.get("/:id", validate({ params: userIdParamsSchema }), getUser);
userRouter.patch(
  "/:id/role",
  validate({ params: userIdParamsSchema, body: updateUserRoleSchema }),
  changeUserRole
);
userRouter.patch(
  "/:id/status",
  validate({ params: userIdParamsSchema, body: updateUserStatusSchema }),
  changeUserStatus
);

export { userRouter };
