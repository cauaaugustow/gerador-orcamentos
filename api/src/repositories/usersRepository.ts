import { prisma } from "../infrastructure/prismaClient.js";

export const usersRepository = {
  create(name: string, email: string, passwordHash: string) {
    return prisma.user.create({
      data: { name, email, passwordHash },
      select: { id: true, name: true, email: true },
    });
  },

  findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  },

  findPublicById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      select: { id: true, name: true, email: true, companyName: true },
    });
  },
};
