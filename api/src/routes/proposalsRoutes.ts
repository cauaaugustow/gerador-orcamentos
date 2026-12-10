import { Router } from "express";
import { proposalsController } from "../controllers/proposalsController.js";

export const proposalsRoutes = Router();
proposalsRoutes.get("/", proposalsController.list);
proposalsRoutes.get("/:id", proposalsController.findById);
proposalsRoutes.post("/", proposalsController.create);
