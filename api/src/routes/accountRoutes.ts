import { Router } from "express";
import { authController } from "../controllers/authController.js";

export const accountRoutes = Router();
accountRoutes.get("/me", authController.me);
