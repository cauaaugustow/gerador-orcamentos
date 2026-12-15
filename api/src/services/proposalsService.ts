import { clientsRepository } from "../repositories/clientsRepository.js";
import { proposalsRepository } from "../repositories/proposalsRepository.js";
import type { ProposalInput, SendProposalInput } from "../domain/inputTypes.js";
import { HttpServiceError, sendProposalEmail } from "./emailService.js";
import { formatProposalFilename, generateProposalPdf } from "./pdfService.js";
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

  async generatePdf(userId: string, proposalId: string) {
    const proposal = await proposalsRepository.findOwnedForExport(proposalId, userId);
    if (!proposal) return null;

    const buffer = await generateProposalPdf(proposal);
    return {
      buffer,
      filename: formatProposalFilename(proposal.code),
    };
  },

  async sendToClient(userId: string, proposalId: string, input: SendProposalInput) {
    const proposal = await proposalsRepository.findOwnedForExport(proposalId, userId);
    if (!proposal) return null;

    const recipientEmail = input.recipientEmail?.trim() || proposal.client.email?.trim();
    if (!recipientEmail) {
      throw new HttpServiceError(
        400,
        "Informe um e-mail de destino ou cadastre o e-mail do cliente antes de enviar.",
      );
    }

    const filename = formatProposalFilename(proposal.code);
    const pdfBuffer = await generateProposalPdf(proposal);

    await sendProposalEmail({
      to: recipientEmail,
      proposal,
      pdfBuffer,
      filename,
      ...(input.message ? { customMessage: input.message } : {}),
    });

    const updated =
      proposal.status === "DRAFT"
        ? await proposalsRepository.markAsSent(proposal.id)
        : await proposalsRepository.findOwnedById(proposal.id, userId);

    return {
      sentTo: recipientEmail,
      filename,
      proposal: updated,
    };
  },
};
