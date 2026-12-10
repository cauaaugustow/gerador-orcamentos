import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { authController } from "../controllers/authController.js";

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Muitas tentativas de cadastro. Tente novamente mais tarde" },
});
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Muitas tentativas de login. Tente novamente mais tarde" },
});

export const authRoutes = Router();
authRoutes.post("/register", registerLimiter, authController.register);
authRoutes.post("/login", loginLimiter, authController.login);
