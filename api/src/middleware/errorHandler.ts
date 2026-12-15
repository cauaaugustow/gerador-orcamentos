import type { ErrorRequestHandler } from "express";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { HttpServiceError } from "../services/emailService.js";

export const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
  if (error instanceof HttpServiceError) {
    res.status(error.statusCode).json({ error: error.message });
    return;
  }
  if (error instanceof z.ZodError) {
    res.status(400).json({ error: "Dados inválidos", details: z.treeifyError(error) });
    return;
  }
  if (error instanceof SyntaxError && "body" in error) {
    res.status(400).json({ error: "JSON inválido" });
    return;
  }
  if (error instanceof RangeError) {
    res.status(400).json({ error: error.message });
    return;
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      res.status(409).json({ error: "Registro já existe" });
      return;
    }
    if (error.code === "P2003") {
      res.status(400).json({ error: "Referência inválida" });
      return;
    }
  }
  console.error(error);
  res.status(500).json({ error: "Erro interno" });
};
