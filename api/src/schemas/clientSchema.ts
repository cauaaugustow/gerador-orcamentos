import { z } from "zod";

export const clientSchema = z.strictObject({
  name: z.string().trim().min(1).max(200),
  email: z.email().optional(),
  phone: z.string().trim().max(40).optional(),
  document: z.string().trim().max(40).optional(),
  notes: z.string().trim().max(5000).optional(),
});
