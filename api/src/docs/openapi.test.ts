import test from "node:test";
import SwaggerParser from "@apidevtools/swagger-parser";
import { openApiDocument } from "./openapi.js";

test("a especificação OpenAPI é válida e todas as referências resolvem", async () => {
  await SwaggerParser.validate(structuredClone(openApiDocument));
});
