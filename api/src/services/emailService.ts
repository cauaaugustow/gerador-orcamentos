import nodemailer from "nodemailer";
import { config } from "../envConfig.js";
import {
  formatMoneyBrl,
  formatProposalCode,
  type ProposalPdfData,
} from "./pdfService.js";

export class HttpServiceError extends Error {
  readonly statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.name = "HttpServiceError";
    this.statusCode = statusCode;
  }
}

export type SendProposalEmailParams = {
  to: string;
  proposal: ProposalPdfData;
  pdfBuffer: Buffer;
  filename: string;
  customMessage?: string;
};

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatDateBr(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value);
  return date.toLocaleDateString("pt-BR", { timeZone: "UTC" });
}

export function isSmtpConfigured(): boolean {
  return Boolean(config.SMTP_HOST && config.SMTP_USER && config.SMTP_PASS);
}

export function buildProposalEmailContent(params: Omit<SendProposalEmailParams, "to" | "pdfBuffer" | "filename">) {
  const { proposal, customMessage } = params;
  const code = formatProposalCode(proposal.code);
  const issuerName = proposal.user.companyName || proposal.user.name;
  const totalFormatted = formatMoneyBrl(proposal.totalCents);
  const validUntilText = proposal.validUntil ? formatDateBr(proposal.validUntil) : null;

  const subject = `Orçamento Nº ${code} - ${proposal.title}`;

  const textParts = [
    `Olá, ${proposal.client.name}!`,
    "",
    customMessage
      ? customMessage
      : `Segue em anexo o orçamento Nº ${code} (${proposal.title}), preparado por ${issuerName}.`,
    "",
    `Valor total: ${totalFormatted}`,
    validUntilText ? `Validade: ${validUntilText}` : null,
    "",
    "Em caso de dúvidas ou para aprovar a proposta, basta responder a este e-mail.",
    "",
    `Atenciosamente,`,
    issuerName,
    proposal.user.companyPhone ? `Telefone: ${proposal.user.companyPhone}` : null,
  ].filter((line): line is string => line !== null);

  const messageHtml = customMessage
    ? `<p style="margin:0 0 16px;white-space:pre-line;color:#294143;">${escapeHtml(customMessage)}</p>`
    : `<p style="margin:0 0 16px;color:#294143;">Segue em anexo o orçamento <strong>Nº ${code}</strong> referente a <strong>${escapeHtml(proposal.title)}</strong>, preparado por ${escapeHtml(issuerName)}.</p>`;

  const html = `<!doctype html>
<html lang="pt-BR">
  <body style="margin:0;padding:24px;background:#f4f8f7;font-family:Arial,Helvetica,sans-serif;color:#173e40;">
    <div style="max-width:580px;margin:0 auto;background:#ffffff;border:1px solid #dbe4e2;border-radius:10px;overflow:hidden;">
      <div style="background:#0f766e;padding:20px 24px;color:#ffffff;">
        <div style="font-size:11px;letter-spacing:0.12em;text-transform:uppercase;opacity:0.9;">Orçamento Nº ${code}</div>
        <h1 style="margin:6px 0 0;font-size:20px;line-height:1.3;">${escapeHtml(proposal.title)}</h1>
      </div>
      <div style="padding:24px;font-size:14px;line-height:1.6;">
        <p style="margin:0 0 12px;color:#173e40;">Olá, <strong>${escapeHtml(proposal.client.name)}</strong>!</p>
        ${messageHtml}
        <div style="margin:20px 0;padding:16px;background:#f4f8f7;border:1px solid #dbe4e2;border-radius:8px;">
          <div style="font-size:12px;color:#647876;text-transform:uppercase;letter-spacing:0.08em;">Resumo da proposta</div>
          <div style="margin-top:8px;font-size:18px;font-weight:bold;color:#0f766e;">Total: ${totalFormatted}</div>
          ${validUntilText ? `<div style="margin-top:4px;font-size:13px;color:#647876;">Válido até: ${validUntilText}</div>` : ""}
        </div>
        <p style="margin:0 0 16px;color:#647876;font-size:13px;">O detalhamento completo está no arquivo PDF anexado a este e-mail. Caso tenha alguma dúvida, basta responder diretamente a esta mensagem.</p>
        <p style="margin:0;color:#173e40;font-size:14px;">
          Atenciosamente,<br />
          <strong>${escapeHtml(issuerName)}</strong>
          ${proposal.user.companyPhone ? `<br /><span style="color:#647876;font-size:13px;">${escapeHtml(proposal.user.companyPhone)}</span>` : ""}
        </p>
      </div>
    </div>
  </body>
</html>`;

  return { subject, text: textParts.join("\n"), html };
}

export async function sendProposalEmail(params: SendProposalEmailParams): Promise<{ messageId: string }> {
  if (!isSmtpConfigured()) {
    throw new HttpServiceError(
      503,
      "Envio de e-mail não configurado. Defina SMTP_HOST, SMTP_USER e SMTP_PASS no arquivo .env da API.",
    );
  }

  const secure = config.SMTP_SECURE ?? config.SMTP_PORT === 465;
  const transporter = nodemailer.createTransport({
    host: config.SMTP_HOST,
    port: config.SMTP_PORT,
    secure,
    auth: {
      user: config.SMTP_USER,
      pass: config.SMTP_PASS,
    },
  });

  const { subject, text, html } = buildProposalEmailContent(params);
  const issuerName = (params.proposal.user.companyName || params.proposal.user.name).replace(/[\r\n"]/g, "").trim();
  const from = config.SMTP_FROM || { name: issuerName, address: config.SMTP_USER! };
  const replyTo = params.proposal.user.companyEmail || params.proposal.user.email;

  try {
    const info = await transporter.sendMail({
      from,
      to: params.to,
      replyTo,
      subject,
      text,
      html,
      attachments: [
        {
          filename: params.filename,
          content: params.pdfBuffer,
          contentType: "application/pdf",
        },
      ],
    });
    return { messageId: info.messageId };
  } catch (error) {
    console.error("Erro ao enviar e-mail SMTP:", error);
    throw new HttpServiceError(
      502,
      "Não foi possível enviar o e-mail pelo servidor SMTP. Verifique as credenciais e tente novamente.",
    );
  }
}
