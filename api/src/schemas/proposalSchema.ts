import { z } from "zod";

export const proposalSchema = z.strictObject({
  clientId: z.uuid(),
  title: z.string().trim().min(1).max(200),
  notes: z.string().trim().max(5000).optional(),
  paymentTerms: z.string().trim().max(5000).optional(),
  validUntil: z.iso.datetime({ offset: true }).optional(),
  discountCents: z.number().int().min(0).max(2_147_483_647).default(0),
  items: z.array(z.strictObject({
    description: z.string().trim().min(1).max(500),
    unit: z.string().trim().min(1).max(30).default("un"),
    quantity: z.string().regex(/^(?:0|[1-9]\d{0,3})(?:\.\d{1,2})?$/)
      .refine((value) => Number(value) > 0, "Quantidade deve ser positiva"),
    unitPriceCents: z.number().int().min(0).max(100_000_000),
  })).min(1).max(100),
});

export const sendProposalSchema = z.strictObject({
  recipientEmail: z.email("Informe um e-mail válido").optional(),
  message: z.string().trim().max(2000).optional(),
});
