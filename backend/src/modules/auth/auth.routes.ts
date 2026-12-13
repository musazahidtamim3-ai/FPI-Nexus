import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { validate } from "../../middlewares/validate.middleware";
import {
  changePassword,
  getMe,
  login,
  logout,
  refresh,
  updateProfile,
} from "./auth.controller";
import {
  changePasswordSchema,
  loginSchema,
  updateProfileSchema,
} from "./auth.validation";

const authRouter = Router();

authRouter.post("/login", validate({ body: loginSchema }), login);
authRouter.post("/refresh", refresh);
authRouter.post("/logout", logout);
authRouter.get("/me", authenticate, getMe);
authRouter.patch(
  "/change-password",
  authenticate,
  validate({ body: changePasswordSchema }),
  changePassword
);
authRouter.patch(
  "/profile",
  authenticate,
  validate({ body: updateProfileSchema }),
  updateProfile
);

export { authRouter };
