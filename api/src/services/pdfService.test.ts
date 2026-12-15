import assert from "node:assert/strict";
import test from "node:test";
import { buildProposalEmailContent } from "./emailService.js";
import {
  formatProposalFilename,
  generateProposalPdf,
  type ProposalPdfData,
} from "./pdfService.js";

const sampleProposal: ProposalPdfData = {
  code: 7,
  title: "Instalação elétrica residencial",
  status: "DRAFT",
  subtotalCents: 250000,
  discountCents: 15000,
  totalCents: 235000,
  createdAt: new Date("2026-12-15T12:00:00.000Z"),
  validUntil: new Date("2026-12-30T12:00:00.000Z"),
  paymentTerms: "50% na aprovação e 50% na entrega.",
  notes: "Garantia de 12 meses para mão de obra.",
  user: {
    name: "Maria Silva",
    email: "maria@empresa.com.br",
    companyName: "MS Engenharia",
    companyDoc: "12.345.678/0001-99",
    companyPhone: "(11) 99999-0000",
    companyEmail: "contato@msengenharia.com.br",
    companyAddress: "Av. Paulista, 1000 - São Paulo/SP",
  },
  client: {
    name: "João Pereira",
    email: "joao@cliente.com.br",
    phone: "(11) 98888-1111",
    document: "123.456.789-00",
  },
  items: [
    {
      description: "Troca de quadro de distribuição",
      unit: "un",
      quantity: "1",
      unitPriceCents: 150000,
      totalCents: 150000,
    },
    {
      description: "Passagem de cabeamento e tomadas",
      unit: "hora",
      quantity: "10",
      unitPriceCents: 10000,
      totalCents: 100000,
    },
  ],
};

test("formata nome do arquivo PDF com código preenchido", () => {
  assert.equal(formatProposalFilename(7), "orcamento-0007.pdf");
});

test("gera um buffer PDF válido para o orçamento", async () => {
  const buffer = await generateProposalPdf(sampleProposal);
  assert.ok(Buffer.isBuffer(buffer));
  assert.ok(buffer.length > 1000);
  assert.equal(buffer.subarray(0, 5).toString("ascii"), "%PDF-");
});

test("monta assunto e corpo do e-mail com escape de HTML", () => {
  const content = buildProposalEmailContent({
    proposal: sampleProposal,
    customMessage: "Olá <script>alert(1)</script> segue proposta.",
  });
  assert.equal(content.subject, "Orçamento Nº 0007 - Instalação elétrica residencial");
  assert.ok(content.text.includes("João Pereira"));
  assert.ok(content.html.includes("&lt;script&gt;alert(1)&lt;/script&gt;"));
  assert.ok(!content.html.includes("<script>"));
});
