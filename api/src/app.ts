import cors from "cors";
import express from "express";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";
import { openApiDocument } from "./docs/openapi.js";
import { config } from "./envConfig.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { requireAuth } from "./middleware/requireAuth.js";
import { accountRoutes } from "./routes/accountRoutes.js";
import { authRoutes } from "./routes/authRoutes.js";
import { clientsRoutes } from "./routes/clientsRoutes.js";
import { proposalsRoutes } from "./routes/proposalsRoutes.js";

export const app = express();
app.disable("x-powered-by");
app.use(helmet());
app.use(cors({ origin: config.CORS_ORIGIN.split(",").map((origin) => origin.trim()) }));
app.use(express.json({ limit: "128kb" }));

app.get("/health", (_req, res) => res.json({ status: "ok" }));
app.get("/openapi.json", (_req, res) => res.json(openApiDocument));
app.use("/docs", swaggerUi.serve, swaggerUi.setup(null, {
  swaggerUrl: "/openapi.json",
  customSiteTitle: "Gerador de orçamentos | API",
  swaggerOptions: { persistAuthorization: false },
}));
app.use("/auth", authRoutes);

// Todas as rotas registradas abaixo exigem um token válido.
app.use(requireAuth);
app.use(accountRoutes);
app.use("/clients", clientsRoutes);
app.use("/proposals", proposalsRoutes);

app.use(errorHandler);
