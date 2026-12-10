import jwt from "jsonwebtoken";
import { config } from "../envConfig.js";

export function signToken(userId: string): string {
  return jwt.sign({}, config.JWT_SECRET, {
    subject: userId,
    expiresIn: "7d",
    issuer: "gerador-orcamentos",
    audience: "gerador-orcamentos-api",
  });
}

export function verifyToken(token: string): string | null {
  try {
    const payload = jwt.verify(token, config.JWT_SECRET, {
      algorithms: ["HS256"],
      issuer: "gerador-orcamentos",
      audience: "gerador-orcamentos-api",
    });
    return typeof payload === "object" && typeof payload.sub === "string" && payload.sub
      ? payload.sub
      : null;
  } catch {
    return null;
  }
}
