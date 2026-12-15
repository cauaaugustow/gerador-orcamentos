import { Router } from "express";
import { proposalsController } from "../controllers/proposalsController.js";

export const proposalsRoutes = Router();
proposalsRoutes.get("/", proposalsController.list);
proposalsRoutes.get("/:id", proposalsController.findById);
proposalsRoutes.get("/:id/pdf", proposalsController.downloadPdf);
proposalsRoutes.post("/", proposalsController.create);
proposalsRoutes.post("/:id/send", proposalsController.send);
