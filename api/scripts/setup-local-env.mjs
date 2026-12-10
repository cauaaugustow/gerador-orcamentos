import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync, unlinkSync } from "node:fs";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import pg from "pg";

const rootEnvPath = fileURLToPath(new URL("../../.env", import.meta.url));
const apiEnvPath = fileURLToPath(new URL("../.env", import.meta.url));
const oldRoot = existsSync(rootEnvPath) ? readFileSync(rootEnvPath, "utf8") : null;
const oldApi = existsSync(apiEnvPath) ? readFileSync(apiEnvPath, "utf8") : null;
const password = randomBytes(32).toString("hex");
const jwtSecret = randomBytes(48).toString("hex");

function upsertEnv(content, key, value) {
  const line = `${key}=${value}`;
  const pattern = new RegExp(`^${key}=.*$`, "m");
  return pattern.test(content)
    ? content.replace(pattern, line)
    : `${content.trimEnd()}${content ? "\n" : ""}${line}\n`;
}

function restore(path, oldContent) {
  if (oldContent === null) {
    if (existsSync(path)) unlinkSync(path);
  } else {
    writeFileSync(path, oldContent, { mode: 0o600 });
  }
}

function saveFiles(newRoot, newApi) {
  try {
    writeFileSync(rootEnvPath, newRoot, { mode: 0o600 });
    writeFileSync(apiEnvPath, newApi, { mode: 0o600 });
  } catch (error) {
    restore(rootEnvPath, oldRoot);
    restore(apiEnvPath, oldApi);
    throw error;
  }
}

if (oldApi === null && oldRoot === null) {
  const databaseUrl = new URL("postgresql://admin@127.0.0.1:5432/orcamentos_db?schema=public");
  databaseUrl.password = password;
  saveFiles(
    `POSTGRES_PASSWORD=${password}\n`,
    `DATABASE_URL="${databaseUrl.toString()}"\nPORT=3001\nHOST="127.0.0.1"\nJWT_SECRET="${jwtSecret}"\nCORS_ORIGIN="http://localhost:5173"\n`,
  );
  console.log("Arquivos .env locais criados com senhas aleatórias.");
} else if (oldApi === null) {
  const existingPassword = dotenv.parse(oldRoot).POSTGRES_PASSWORD;
  if (!existingPassword) throw new Error("POSTGRES_PASSWORD ausente no .env da raiz.");
  const databaseUrl = new URL("postgresql://admin@127.0.0.1:5432/orcamentos_db?schema=public");
  databaseUrl.password = existingPassword;
  saveFiles(oldRoot, `DATABASE_URL="${databaseUrl.toString()}"\nPORT=3001\nHOST="127.0.0.1"\nJWT_SECRET="${jwtSecret}"\nCORS_ORIGIN="http://localhost:5173"\n`);
  console.log("api/.env criado com JWT_SECRET aleatória.");
} else {
  const current = dotenv.parse(oldApi);
  if (!current.DATABASE_URL) throw new Error("DATABASE_URL ausente em api/.env");
  const databaseUrl = new URL(current.DATABASE_URL);
  const localHost = ["localhost", "127.0.0.1"].includes(databaseUrl.hostname);
  if (!localHost || databaseUrl.protocol !== "postgresql:" || databaseUrl.username !== "admin" || databaseUrl.pathname !== "/orcamentos_db" || databaseUrl.port !== "5432") {
    throw new Error("A troca automática só aceita o banco local do docker-compose.yml.");
  }
  if (oldRoot !== null) {
    const currentRoot = dotenv.parse(oldRoot);
    if (currentRoot.POSTGRES_PASSWORD !== decodeURIComponent(databaseUrl.password)) {
      throw new Error("A senha do .env da raiz não corresponde à DATABASE_URL da API.");
    }
  }

  if (oldRoot === null) {
    writeFileSync(rootEnvPath, `POSTGRES_PASSWORD=${decodeURIComponent(databaseUrl.password)}\n`, { mode: 0o600 });
  }

  const originalPassword = decodeURIComponent(databaseUrl.password);
  const connection = new pg.Client({ connectionString: current.DATABASE_URL });
  let passwordChanged = false;
  try {
    await connection.connect();
    const identity = await connection.query("SELECT current_user AS name");
    if (identity.rows[0]?.name !== "admin") throw new Error("O usuário do banco não é admin.");

    const statement = await connection.query("SELECT format('ALTER ROLE %I PASSWORD %L', current_user, $1::text) AS sql", [password]);
    await connection.query(statement.rows[0].sql);
    passwordChanged = true;

    databaseUrl.password = password;
    const verification = new pg.Client({ connectionString: databaseUrl.toString() });
    try {
      await verification.connect();
      await verification.query("SELECT 1");
    } finally {
      await verification.end();
    }

    const newRoot = upsertEnv(oldRoot ?? "", "POSTGRES_PASSWORD", password);
    const newApi = upsertEnv(upsertEnv(oldApi, "DATABASE_URL", `"${databaseUrl.toString()}"`), "JWT_SECRET", `"${jwtSecret}"`);
    saveFiles(newRoot, newApi);
    console.log("Senha do banco e JWT_SECRET trocadas; conexão nova verificada.");
  } catch (error) {
    if (passwordChanged) {
      const rollback = await connection.query("SELECT format('ALTER ROLE %I PASSWORD %L', current_user, $1::text) AS sql", [originalPassword]);
      await connection.query(rollback.rows[0].sql);
    }
    throw error;
  } finally {
    await connection.end();
  }
}
