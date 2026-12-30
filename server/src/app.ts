import express, { type Request, type Response, type NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { apiRateLimiter } from "./middleware/rateLimit.js";
import authRoutes from "./routes/auth.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import pageRoutes from "./routes/page.routes.js";
import searchRoutes from "./routes/search.routes.js";
import taskRoutes from "./routes/task.routes.js";
import { AppError } from "./utils/AppError.js";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.CLIENT_ORIGIN,
      credentials: true,
    })
  );
  app.use(express.json({ limit: "2mb" }));
  app.use(cookieParser());
  app.use("/api/v1", apiRateLimiter);

  app.get("/api/v1/health", (_req: Request, res: Response) => {
    res.status(200).json({
      success: true,
      data: {
        status: "ok",
        service: "notely-api",
        timestamp: new Date().toISOString(),
      },
    });
  });

  app.use("/api/v1/auth", authRoutes);
  app.use("/api/v1/pages", pageRoutes);
  app.use("/api/v1/dashboard", dashboardRoutes);
  app.use("/api/v1/search", searchRoutes);
  app.use("/api/v1/tasks", taskRoutes);

  app.use((_req: Request, _res: Response, next: NextFunction) => {
    next(new AppError(404, "NOT_FOUND", "The requested endpoint does not exist."));
  });

  app.use(errorHandler);

  return app;
}
