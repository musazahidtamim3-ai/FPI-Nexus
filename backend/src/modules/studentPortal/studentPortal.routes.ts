
import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { authorize } from "../../middlewares/rbac.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { studentListQuerySchema } from "./studentPortal.validation";
import {
     getOverview,
     getProfile,
     getRoutine,
     getAttendance,
     getMaterials,
     getExams,
     getResults,
     getNotices,
} from "./studentPortal.controller";

const studentPortalRouter = Router();

studentPortalRouter.use(authenticate, authorize("student"));

studentPortalRouter.get("/overview", getOverview);
studentPortalRouter.get("/profile", getProfile);

studentPortalRouter.get(
     "/routine",
     validate({ query: studentListQuerySchema }),
     getRoutine
);

studentPortalRouter.get(
     "/attendance",
     validate({ query: studentListQuerySchema }),
     getAttendance
);

studentPortalRouter.get(
     "/materials",
     validate({ query: studentListQuerySchema }),
     getMaterials
);

studentPortalRouter.get(
     "/exams",
     validate({ query: studentListQuerySchema }),
     getExams
);

studentPortalRouter.get(
     "/results",
     validate({ query: studentListQuerySchema }),
     getResults
);

studentPortalRouter.get(
     "/notices",
     validate({ query: studentListQuerySchema }),
     getNotices
);

export { studentPortalRouter };
