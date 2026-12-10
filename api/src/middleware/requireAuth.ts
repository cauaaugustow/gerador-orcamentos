import type { RequestHandler } from "express";
import { verifyToken } from "../security/tokenService.js";

export const requireAuth: RequestHandler = (req, res, next) => {
  const match = /^Bearer (.+)$/i.exec(req.header("authorization") ?? "");
  if (!match) {
    res.status(401).json({ error: "Token de acesso ausente" });
    return;
  }

  const userId = verifyToken(match[1]!);
  if (!userId) {
    res.status(401).json({ error: "Token de acesso inválido ou expirado" });
    return;
  }
  res.locals.userId = userId;
  next();
};
