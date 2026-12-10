import { prisma } from "../infrastructure/prismaClient.js";
import type { ClientInput } from "../domain/inputTypes.js";

export const clientsRepository = {
  listByUser(userId: string) {
    return prisma.client.findMany({ where: { userId }, orderBy: { createdAt: "desc" } });
  },

  findOwnedById(id: string, userId: string) {
    return prisma.client.findFirst({ where: { id, userId } });
  },

  createForUser(userId: string, input: ClientInput) {
    return prisma.client.create({
      data: {
        userId,
        name: input.name,
        email: input.email ?? null,
        phone: input.phone ?? null,
        document: input.document ?? null,
        notes: input.notes ?? null,
      },
    });
  },
};
