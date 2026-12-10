import type { RequestHandler } from "express";
import { credentialsSchema, registerSchema } from "../schemas/authSchema.js";
import { authService } from "../services/authService.js";

export const authController: Record<"register" | "login" | "me", RequestHandler> = {
  async register(req, res) {
    const input = registerSchema.parse(req.body);
    const result = await authService.register(input);
    res.status(201).json(result);
  },

  async login(req, res) {
    const input = credentialsSchema.parse(req.body);
    const result = await authService.login(input);
    if (!result) {
      res.status(401).json({ error: "Credenciais inválidas" });
      return;
    }
    res.json(result);
  },

  async me(_req, res) {
    const user = await authService.getCurrentUser(res.locals.userId as string);
    if (!user) {
      res.status(401).json({ error: "Usuário não encontrado" });
      return;
    }
    res.json(user);
  },
};
