import { prisma } from "../infrastructure/prismaClient.js";

type CreateProposalRecord = {
  userId: string;
  clientId: string;
  title: string;
  notes: string | null;
  paymentTerms: string | null;
  validUntil: Date | null;
  discountCents: number;
  subtotalCents: number;
  totalCents: number;
  items: Array<{
    description: string;
    unit: string;
    quantity: string;
    unitPriceCents: number;
    totalCents: number;
  }>;
};

export const proposalsRepository = {
  listByUser(userId: string) {
    return prisma.proposal.findMany({
      where: { userId },
      include: { client: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
    });
  },

  findOwnedById(id: string, userId: string) {
    return prisma.proposal.findFirst({
      where: { id, userId },
      include: { client: true, items: { orderBy: { position: "asc" } } },
    });
  },

  findOwnedForExport(id: string, userId: string) {
    return prisma.proposal.findFirst({
      where: { id, userId },
      include: {
        user: {
          select: {
            name: true,
            email: true,
            companyName: true,
            companyDoc: true,
            companyPhone: true,
            companyEmail: true,
            companyAddress: true,
          },
        },
        client: true,
        items: { orderBy: { position: "asc" } },
      },
    });
  },

  markAsSent(id: string) {
    return prisma.proposal.update({
      where: { id },
      data: { status: "SENT" },
      include: { client: true, items: { orderBy: { position: "asc" } } },
    });
  },

  create(data: CreateProposalRecord) {
    return prisma.proposal.create({
      data: {
        userId: data.userId,
        clientId: data.clientId,
        title: data.title,
        notes: data.notes,
        paymentTerms: data.paymentTerms,
        validUntil: data.validUntil,
        discountCents: data.discountCents,
        subtotalCents: data.subtotalCents,
        totalCents: data.totalCents,
        items: {
          create: data.items.map((item, position) => ({ ...item, position })),
        },
      },
      include: { client: true, items: { orderBy: { position: "asc" } } },
    });
  },
};
