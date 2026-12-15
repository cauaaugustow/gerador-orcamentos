import PDFDocument from "pdfkit";

export type ProposalPdfData = {
  code: number;
  title: string;
  status: string;
  subtotalCents: number;
  discountCents: number;
  totalCents: number;
  createdAt: Date | string;
  validUntil: Date | string | null;
  paymentTerms: string | null;
  notes: string | null;
  user: {
    name: string;
    email: string;
    companyName: string | null;
    companyDoc: string | null;
    companyPhone: string | null;
    companyEmail: string | null;
    companyAddress: string | null;
  };
  client: {
    name: string;
    email: string | null;
    phone: string | null;
    document: string | null;
  };
  items: Array<{
    description: string;
    unit: string;
    quantity: { toString(): string } | string | number;
    unitPriceCents: number;
    totalCents: number;
  }>;
};

const STATUS_LABELS: Record<string, string> = {
  DRAFT: "Rascunho",
  SENT: "Enviado",
  APPROVED: "Aprovado",
  REJECTED: "Recusado",
  EXPIRED: "Expirado",
};

const COLORS = {
  primary: "#0f766e",
  dark: "#173e40",
  text: "#294143",
  muted: "#647876",
  border: "#dbe4e2",
  surface: "#f4f8f7",
  white: "#ffffff",
};

export function formatProposalCode(code: number): string {
  return String(code).padStart(4, "0");
}

export function formatProposalFilename(code: number): string {
  return `orcamento-${formatProposalCode(code)}.pdf`;
}

export function formatMoneyBrl(cents: number): string {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function formatDateBr(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value);
  return date.toLocaleDateString("pt-BR", { timeZone: "UTC" });
}

function formatQuantity(value: { toString(): string } | string | number): string {
  const num = Number(value.toString());
  if (!Number.isFinite(num)) return value.toString();
  return num.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
}

export function generateProposalPdf(proposal: ProposalPdfData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margin: 48,
      bufferPages: true,
      info: {
        Title: `Orçamento #${formatProposalCode(proposal.code)} - ${proposal.title}`,
        Author: proposal.user.companyName || proposal.user.name,
      },
    });

    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const pageWidth = doc.page.width;
    const margin = 48;
    const contentWidth = pageWidth - margin * 2;
    const codeFormatted = formatProposalCode(proposal.code);
    const issuerName = proposal.user.companyName || proposal.user.name;
    const issuerEmail = proposal.user.companyEmail || proposal.user.email;

    // Top accent bar
    doc.rect(0, 0, pageWidth, 8).fill(COLORS.primary);

    // Header: Issuer (left) & Proposal metadata (right)
    const headerTop = 36;
    doc.fillColor(COLORS.dark).font("Helvetica-Bold").fontSize(18).text(issuerName, margin, headerTop, {
      width: contentWidth * 0.58,
    });

    let issuerY = doc.y + 4;
    doc.font("Helvetica").fontSize(9).fillColor(COLORS.muted);
    const issuerLines = [
      proposal.user.companyDoc ? `Documento: ${proposal.user.companyDoc}` : null,
      issuerEmail,
      proposal.user.companyPhone,
      proposal.user.companyAddress,
    ].filter((line): line is string => Boolean(line));

    for (const line of issuerLines) {
      doc.text(line, margin, issuerY, { width: contentWidth * 0.58 });
      issuerY = doc.y + 2;
    }

    const metaX = margin + contentWidth * 0.6;
    const metaWidth = contentWidth * 0.4;
    doc
      .fillColor(COLORS.primary)
      .font("Helvetica-Bold")
      .fontSize(10)
      .text(`ORÇAMENTO Nº ${codeFormatted}`, metaX, headerTop, {
        width: metaWidth,
        align: "right",
      });

    let metaY = doc.y + 6;
    doc.font("Helvetica").fontSize(9).fillColor(COLORS.muted);
    doc.text(`Emissão: ${formatDateBr(proposal.createdAt)}`, metaX, metaY, {
      width: metaWidth,
      align: "right",
    });
    metaY = doc.y + 2;

    if (proposal.validUntil) {
      doc.text(`Validade: ${formatDateBr(proposal.validUntil)}`, metaX, metaY, {
        width: metaWidth,
        align: "right",
      });
      metaY = doc.y + 2;
    }

    const statusLabel = STATUS_LABELS[proposal.status] ?? proposal.status;
    doc.text(`Status: ${statusLabel}`, metaX, metaY, {
      width: metaWidth,
      align: "right",
    });
    metaY = doc.y;

    let cursorY = Math.max(issuerY, metaY) + 18;

    // Divider
    doc
      .moveTo(margin, cursorY)
      .lineTo(margin + contentWidth, cursorY)
      .strokeColor(COLORS.border)
      .lineWidth(1)
      .stroke();

    cursorY += 16;

    // Proposal Title
    doc
      .fillColor(COLORS.dark)
      .font("Helvetica-Bold")
      .fontSize(15)
      .text(proposal.title, margin, cursorY, { width: contentWidth });
    cursorY = doc.y + 14;

    // Client Card
    const clientDetails = [
      proposal.client.document ? `Documento: ${proposal.client.document}` : null,
      proposal.client.email ? `E-mail: ${proposal.client.email}` : null,
      proposal.client.phone ? `Telefone: ${proposal.client.phone}` : null,
    ].filter((line): line is string => Boolean(line));

    const clientCardHeight = 38 + clientDetails.length * 14 + 10;
    doc
      .roundedRect(margin, cursorY, contentWidth, clientCardHeight, 6)
      .fillAndStroke(COLORS.surface, COLORS.border);

    doc
      .fillColor(COLORS.primary)
      .font("Helvetica-Bold")
      .fontSize(8)
      .text("CLIENTE", margin + 14, cursorY + 12);

    doc
      .fillColor(COLORS.dark)
      .font("Helvetica-Bold")
      .fontSize(11)
      .text(proposal.client.name, margin + 14, cursorY + 24, { width: contentWidth - 28 });

    let clientTextY = cursorY + 40;
    doc.font("Helvetica").fontSize(9).fillColor(COLORS.muted);
    for (const detail of clientDetails) {
      doc.text(detail, margin + 14, clientTextY, { width: contentWidth - 28 });
      clientTextY += 14;
    }

    cursorY += clientCardHeight + 20;

    // Items Table
    const colDescWidth = contentWidth * 0.48;
    const colQtyWidth = contentWidth * 0.16;
    const colUnitWidth = contentWidth * 0.18;
    const colTotalWidth = contentWidth * 0.18;

    const colDescX = margin;
    const colQtyX = colDescX + colDescWidth;
    const colUnitX = colQtyX + colQtyWidth;
    const colTotalX = colUnitX + colUnitWidth;

    const drawTableHeader = (y: number): number => {
      doc.rect(margin, y, contentWidth, 24).fill(COLORS.dark);
      doc.fillColor(COLORS.white).font("Helvetica-Bold").fontSize(8.5);
      doc.text("DESCRIÇÃO", colDescX + 8, y + 8, { width: colDescWidth - 12 });
      doc.text("QTD.", colQtyX + 4, y + 8, { width: colQtyWidth - 8, align: "right" });
      doc.text("VALOR UNIT.", colUnitX + 4, y + 8, { width: colUnitWidth - 8, align: "right" });
      doc.text("TOTAL", colTotalX + 4, y + 8, { width: colTotalWidth - 12, align: "right" });
      return y + 24;
    };

    const ensureSpace = (neededHeight: number, repeatTableHeader = false) => {
      const bottomLimit = doc.page.height - 64;
      if (cursorY + neededHeight > bottomLimit) {
        doc.addPage();
        doc.rect(0, 0, pageWidth, 8).fill(COLORS.primary);
        cursorY = 36;
        if (repeatTableHeader) {
          cursorY = drawTableHeader(cursorY);
        }
      }
    };

    cursorY = drawTableHeader(cursorY);

    proposal.items.forEach((item, index) => {
      doc.font("Helvetica").fontSize(9.5);
      const descHeight = doc.heightOfString(item.description, { width: colDescWidth - 16 });
      const rowHeight = Math.max(26, descHeight + 14);

      ensureSpace(rowHeight, true);

      if (index % 2 === 1) {
        doc.rect(margin, cursorY, contentWidth, rowHeight).fill(COLORS.surface);
      }

      doc
        .moveTo(margin, cursorY + rowHeight)
        .lineTo(margin + contentWidth, cursorY + rowHeight)
        .strokeColor(COLORS.border)
        .lineWidth(0.5)
        .stroke();

      const textY = cursorY + 7;
      doc.fillColor(COLORS.text).font("Helvetica").fontSize(9.5);
      doc.text(item.description, colDescX + 8, textY, { width: colDescWidth - 16 });
      doc.text(`${formatQuantity(item.quantity)} ${item.unit}`, colQtyX + 4, textY, {
        width: colQtyWidth - 8,
        align: "right",
      });
      doc.text(formatMoneyBrl(item.unitPriceCents), colUnitX + 4, textY, {
        width: colUnitWidth - 8,
        align: "right",
      });
      doc.font("Helvetica-Bold").text(formatMoneyBrl(item.totalCents), colTotalX + 4, textY, {
        width: colTotalWidth - 12,
        align: "right",
      });

      cursorY += rowHeight;
    });

    cursorY += 16;

    // Totals box
    ensureSpace(90);
    const totalsBoxWidth = 230;
    const totalsBoxX = margin + contentWidth - totalsBoxWidth;

    doc.font("Helvetica").fontSize(9.5).fillColor(COLORS.muted);
    doc.text("Subtotal", totalsBoxX, cursorY, { width: 110 });
    doc.fillColor(COLORS.text).font("Helvetica-Bold").text(formatMoneyBrl(proposal.subtotalCents), totalsBoxX + 110, cursorY, {
      width: totalsBoxWidth - 110,
      align: "right",
    });
    cursorY += 18;

    doc.font("Helvetica").fontSize(9.5).fillColor(COLORS.muted);
    doc.text("Desconto", totalsBoxX, cursorY, { width: 110 });
    doc.fillColor(COLORS.text).font("Helvetica-Bold").text(`- ${formatMoneyBrl(proposal.discountCents)}`, totalsBoxX + 110, cursorY, {
      width: totalsBoxWidth - 110,
      align: "right",
    });
    cursorY += 18;

    doc
      .moveTo(totalsBoxX, cursorY)
      .lineTo(margin + contentWidth, cursorY)
      .strokeColor(COLORS.border)
      .lineWidth(1)
      .stroke();
    cursorY += 10;

    doc.font("Helvetica-Bold").fontSize(12).fillColor(COLORS.dark);
    doc.text("Total", totalsBoxX, cursorY, { width: 110 });
    doc.fillColor(COLORS.primary).text(formatMoneyBrl(proposal.totalCents), totalsBoxX + 110, cursorY, {
      width: totalsBoxWidth - 110,
      align: "right",
    });
    cursorY += 28;

    // Payment Terms & Notes
    const renderSection = (title: string, body: string) => {
      doc.font("Helvetica").fontSize(9.5);
      const bodyHeight = doc.heightOfString(body, { width: contentWidth });
      ensureSpace(bodyHeight + 34);

      doc.fillColor(COLORS.primary).font("Helvetica-Bold").fontSize(8.5).text(title, margin, cursorY);
      cursorY = doc.y + 4;
      doc.fillColor(COLORS.text).font("Helvetica").fontSize(9.5).text(body, margin, cursorY, {
        width: contentWidth,
      });
      cursorY = doc.y + 16;
    };

    if (proposal.paymentTerms) {
      renderSection("CONDIÇÕES DE PAGAMENTO", proposal.paymentTerms);
    }

    if (proposal.notes) {
      renderSection("OBSERVAÇÕES", proposal.notes);
    }

    // Footer with page numbers
    const range = doc.bufferedPageRange();
    for (let i = range.start; i < range.start + range.count; i++) {
      doc.switchToPage(i);
      const footerY = doc.page.height - 34;
      doc
        .moveTo(margin, footerY - 8)
        .lineTo(margin + contentWidth, footerY - 8)
        .strokeColor(COLORS.border)
        .lineWidth(0.5)
        .stroke();
      doc
        .font("Helvetica")
        .fontSize(8)
        .fillColor(COLORS.muted)
        .text(
          `${issuerName} · Orçamento Nº ${codeFormatted}`,
          margin,
          footerY,
          { width: contentWidth * 0.7 },
        );
      doc.text(`Página ${i + 1} de ${range.count}`, margin + contentWidth * 0.7, footerY, {
        width: contentWidth * 0.3,
        align: "right",
      });
    }

    doc.end();
  });
}
