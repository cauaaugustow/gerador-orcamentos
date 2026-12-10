import type { RequestHandler } from "express";
import { clientSchema } from "../schemas/clientSchema.js";
import { clientsService } from "../services/clientsService.js";

export const clientsController: Record<"list" | "create", RequestHandler> = {
  async list(_req, res) {
    const clients = await clientsService.list(res.locals.userId as string);
    res.json(clients);
  },

  async create(req, res) {
    const input = clientSchema.parse(req.body);
    const client = await clientsService.create(res.locals.userId as string, input);
    res.status(201).json(client);
  },
};
