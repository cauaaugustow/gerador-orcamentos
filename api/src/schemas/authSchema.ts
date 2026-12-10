import { z } from "zod";

export const credentialsSchema = z.strictObject({
  email: z.email().transform((email) => email.trim().toLowerCase()),
  password: z.string().min(8).refine((password) => Buffer.byteLength(password, "utf8") <= 72,
    "Senha deve ter no máximo 72 bytes"),
});
export const registerSchema = credentialsSchema.extend({ name: z.string().trim().min(1).max(120) });
