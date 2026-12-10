import { app } from "./app.js";
import { config } from "./envConfig.js";
import { prisma } from "./infrastructure/prismaClient.js";

try {
  await prisma.$connect();
  const server = app.listen(config.PORT, config.HOST, () => {
    console.log(`API disponível em ${config.HOST}:${config.PORT}`);
  });

  for (const signal of ["SIGINT", "SIGTERM"] as const) {
    process.on(signal, () => {
      server.close(() => {
        void prisma.$disconnect().finally(() => process.exit(0));
      });
    });
  }
} catch (error) {
  console.error("Falha ao conectar ao banco:", error);
  process.exitCode = 1;
  await prisma.$disconnect();
}
