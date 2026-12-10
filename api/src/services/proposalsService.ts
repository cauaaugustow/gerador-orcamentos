import { clientsRepository } from "../repositories/clientsRepository.js";
import { proposalsRepository } from "../repositories/proposalsRepository.js";
import type { ProposalInput } from "../domain/inputTypes.js";
import { calculateItems } from "./pricingService.js";

export const proposalsService = {
  list(userId: string) {
    return proposalsRepository.listByUser(userId);
  },

  findById(userId: string, proposalId: string) {
    return proposalsRepository.findOwnedById(proposalId, userId);
  },

  async create(userId: string, input: ProposalInput) {
    const client = await clientsRepository.findOwnedById(input.clientId, userId);
    if (!client) return null;

    const { pricedItems, subtotalCents, totalCents } = calculateItems(input.items, input.discountCents);
    return proposalsRepository.create({
      userId,
      clientId: client.id,
      title: input.title,
      notes: input.notes ?? null,
      paymentTerms: input.paymentTerms ?? null,
      validUntil: input.validUntil ? new Date(input.validUntil) : null,
      discountCents: input.discountCents,
      subtotalCents,
      totalCents,
      items: pricedItems,
    });
  },
};
