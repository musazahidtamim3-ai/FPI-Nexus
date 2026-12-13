import { Request, Response, Router } from "express";
import { getDbState } from "../config/db";
import { env } from "../config/env";
import { sendSuccess } from "../utils/apiResponse";

const healthRouter = Router();

healthRouter.get("/", (_req: Request, res: Response) => {
  sendSuccess(
    res,
    {
      service: "fpi-nexus-backend",
      status: "ok",
      environment: env.NODE_ENV,
      database: getDbState(),
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    },
    "FPI NEXUS API is healthy"
  );
});

export { healthRouter };
