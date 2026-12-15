import type { RequestHandler } from "express";
import { proposalSchema, sendProposalSchema } from "../schemas/proposalSchema.js";
import { proposalsService } from "../services/proposalsService.js";

export const proposalsController: Record<
  "list" | "findById" | "create" | "downloadPdf" | "send",
  RequestHandler
> = {
  async list(_req, res) {
    const proposals = await proposalsService.list(res.locals.userId as string);
    res.json(proposals);
  },

  async findById(req, res) {
    const proposal = await proposalsService.findById(res.locals.userId as string, String(req.params.id));
    if (!proposal) {
      res.status(404).json({ error: "Orçamento não encontrado" });
      return;
    }
    res.json(proposal);
  },

  async create(req, res) {
    const input = proposalSchema.parse(req.body);
    const proposal = await proposalsService.create(res.locals.userId as string, input);
    if (!proposal) {
      res.status(404).json({ error: "Cliente não encontrado" });
      return;
    }
    res.status(201).json(proposal);
  },

  async downloadPdf(req, res) {
    const result = await proposalsService.generatePdf(res.locals.userId as string, String(req.params.id));
    if (!result) {
      res.status(404).json({ error: "Orçamento não encontrado" });
      return;
    }
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${result.filename}"`);
    res.send(result.buffer);
  },

  async send(req, res) {
    const input = sendProposalSchema.parse(req.body ?? {});
    const result = await proposalsService.sendToClient(
      res.locals.userId as string,
      String(req.params.id),
      input,
    );
    if (!result) {
      res.status(404).json({ error: "Orçamento não encontrado" });
      return;
    }
    res.json(result);
  },
};
