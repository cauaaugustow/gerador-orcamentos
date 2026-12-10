import { Router } from "express";
import { clientsController } from "../controllers/clientsController.js";

export const clientsRoutes = Router();
clientsRoutes.get("/", clientsController.list);
clientsRoutes.post("/", clientsController.create);
