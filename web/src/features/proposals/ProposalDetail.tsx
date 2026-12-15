"use client";

import { type FormEvent, useState } from "react";
import { CheckCircle2, ChevronLeft, Download, Loader2, Send, X } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { apiDownload, apiRequest } from "@/lib/client/api";
import { formatDate, formatMoney, formatProposalCode, statusNames } from "@/lib/client/formatters";
import type { Proposal } from "@/types/domain";

type ProposalDetailProps = {
  proposal: Proposal;
  onBack: () => void;
  onProposalUpdated: (proposal: Proposal) => void;
};

type SendProposalResponse = {
  sentTo: string;
  filename: string;
  proposal: Proposal;
};

export function ProposalDetail({ proposal, onBack, onProposalUpdated }: ProposalDetailProps) {
  const [downloading, setDownloading] = useState(false);
  const [showSendForm, setShowSendForm] = useState(false);
  const [sending, setSending] = useState(false);
  const [recipientEmail, setRecipientEmail] = useState(proposal.client.email ?? "");
  const [message, setMessage] = useState("");
  const [feedbackError, setFeedbackError] = useState("");
  const [feedbackSuccess, setFeedbackSuccess] = useState("");

  async function handleDownloadPdf() {
    setDownloading(true);
    setFeedbackError("");
    try {
      const code = formatProposalCode(proposal.code);
      await apiDownload(`/proposals/${proposal.id}/pdf`, `orcamento-${code}.pdf`);
    } catch (cause) {
      setFeedbackError((cause as Error).message);
    } finally {
      setDownloading(false);
    }
  }

  async function handleSendProposal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setFeedbackError("");
    setFeedbackSuccess("");

    try {
      const payload: { recipientEmail?: string; message?: string } = {};
      const trimmedEmail = recipientEmail.trim();
      const trimmedMessage = message.trim();
      if (trimmedEmail) payload.recipientEmail = trimmedEmail;
      if (trimmedMessage) payload.message = trimmedMessage;

      const result = await apiRequest<SendProposalResponse>(`/proposals/${proposal.id}/send`, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      onProposalUpdated(result.proposal);
      setFeedbackSuccess(`Orçamento enviado para ${result.sentTo} com o arquivo ${result.filename} em anexo.`);
      setShowSendForm(false);
      setMessage("");
    } catch (cause) {
      setFeedbackError((cause as Error).message);
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="mx-auto max-w-[1450px] px-5 pt-7 pb-16 md:px-7 md:pt-9 lg:px-11 lg:pt-11 lg:pb-20">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={onBack}
        className="mb-6 h-auto gap-1.5 px-0 text-xs font-bold text-[#738a89] hover:bg-transparent hover:text-foreground"
      >
        <ChevronLeft className="size-4" strokeWidth={1.8} /> Voltar aos orçamentos
      </Button>

      <div className="mb-7 flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[11px] font-extrabold tracking-[0.15em] text-brand-eyebrow">
              ORÇAMENTO Nº {formatProposalCode(proposal.code)}
            </span>
            <Badge variant="status" className="px-3 py-1">
              {statusNames[proposal.status] ?? proposal.status}
            </Badge>
          </div>
          <h1 className="mt-2 mb-1 text-[27px] leading-tight font-extrabold md:text-[31px]">
            {proposal.title}
          </h1>
          <p className="text-[13px] text-muted-foreground">
            Para {proposal.client.name} · Criado em {formatDate(proposal.createdAt)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={handleDownloadPdf}
            disabled={downloading}
          >
            {downloading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Download className="size-4" strokeWidth={1.8} />
            )}
            {downloading ? "Gerando PDF..." : "Baixar PDF"}
          </Button>
          <Button
            type="button"
            onClick={() => {
              setShowSendForm((prev) => !prev);
              setFeedbackError("");
            }}
          >
            <Send className="size-4" strokeWidth={1.8} />
            Enviar ao cliente
          </Button>
        </div>
      </div>

      {feedbackError && (
        <Alert variant="destructive" className="mb-5 flex items-center justify-between gap-4">
          <AlertDescription>{feedbackError}</AlertDescription>
          <button
            type="button"
            onClick={() => setFeedbackError("")}
            aria-label="Fechar aviso"
            className="shrink-0 opacity-80 hover:opacity-100"
          >
            <X className="size-4" />
          </button>
        </Alert>
      )}

      {feedbackSuccess && (
        <Alert className="mb-5 flex items-center justify-between gap-4 border-emerald-200 bg-emerald-50 text-emerald-900">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
            <AlertDescription className="text-emerald-900">{feedbackSuccess}</AlertDescription>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackSuccess("")}
            aria-label="Fechar confirmação"
            className="shrink-0 opacity-70 hover:opacity-100"
          >
            <X className="size-4" />
          </button>
        </Alert>
      )}

      {showSendForm && (
        <Card className="mb-6 p-6">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <span className="text-[11px] font-extrabold tracking-[0.15em] text-brand-eyebrow">
                ENVIO POR E-MAIL
              </span>
              <h2 className="mt-1 text-[17px] font-bold">Enviar orçamento com PDF em anexo</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                O PDF deste orçamento será gerado automaticamente e anexado ao e-mail enviado ao cliente.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowSendForm(false)}
              aria-label="Fechar formulário de envio"
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          </div>

          <form onSubmit={handleSendProposal} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="recipientEmail">E-mail do destinatário</Label>
              <Input
                id="recipientEmail"
                name="recipientEmail"
                type="email"
                required
                placeholder="cliente@empresa.com.br"
                value={recipientEmail}
                onChange={(event) => setRecipientEmail(event.target.value)}
                disabled={sending}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="sendMessage">Mensagem personalizada (opcional)</Label>
              <Textarea
                id="sendMessage"
                name="message"
                rows={3}
                maxLength={2000}
                placeholder="Ex.: Olá! Segue o orçamento atualizado conforme conversamos."
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                disabled={sending}
              />
            </div>

            <div className="flex flex-wrap justify-end gap-2.5 pt-1">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowSendForm(false)}
                disabled={sending}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={sending}>
                {sending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Send className="size-4" strokeWidth={1.8} />
                )}
                {sending ? "Enviando..." : "Enviar e-mail com PDF"}
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(240px,1fr)]">
        <Card className="overflow-hidden pt-6">
          <h3 className="mx-6 mb-5 text-[17px] font-bold">Itens do orçamento</h3>

          <Table className="min-w-[500px]">
            <TableHeader>
              <TableRow className="border-t-0">
                <TableHead>DESCRIÇÃO</TableHead>
                <TableHead>QTD.</TableHead>
                <TableHead>VALOR UNIT.</TableHead>
                <TableHead className="text-right">TOTAL</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {proposal.items?.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-bold text-[#294143]">{item.description}</TableCell>
                  <TableCell>
                    {item.quantity} {item.unit}
                  </TableCell>
                  <TableCell>{formatMoney(item.unitPriceCents)}</TableCell>
                  <TableCell className="text-right">{formatMoney(item.totalCents)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="mx-6 ml-auto grid max-w-[290px] gap-3 border-t border-border pt-5 pb-6">
            <div className="flex justify-between gap-7 text-xs text-[#82918f]">
              <span>Subtotal</span>
              <strong className="text-[#365153]">{formatMoney(proposal.subtotalCents)}</strong>
            </div>
            <div className="flex justify-between gap-7 text-xs text-[#82918f]">
              <span>Desconto</span>
              <strong className="text-[#365153]">− {formatMoney(proposal.discountCents)}</strong>
            </div>
            <div className="flex justify-between gap-7 border-t border-border pt-3 text-base font-extrabold text-[#173e40]">
              <span>Total</span>
              <strong className="text-primary">{formatMoney(proposal.totalCents)}</strong>
            </div>
          </div>
        </Card>

        <div className="grid gap-4">
          <Card className="p-5">
            <span className="text-[11px] font-extrabold tracking-[0.15em] text-brand-eyebrow">
              CLIENTE
            </span>
            <h3 className="my-2.5 text-[17px] font-bold">{proposal.client.name}</h3>
            <p className="my-1.5 text-xs leading-relaxed text-[#7d8e8b]">
              {proposal.client.email || "Sem e-mail informado"}
            </p>
            <p className="my-1.5 text-xs leading-relaxed text-[#7d8e8b]">
              {proposal.client.phone || "Sem telefone informado"}
            </p>
          </Card>

          <Card className="p-5">
            <span className="text-[11px] font-extrabold tracking-[0.15em] text-brand-eyebrow">
              DETALHES
            </span>
            <div className="my-4 grid gap-1.5 text-xs">
              <span className="text-[#94a4a1]">Validade</span>
              <strong className="text-[#3e5859]">
                {proposal.validUntil ? formatDate(proposal.validUntil) : "Não definida"}
              </strong>
            </div>

            {proposal.paymentTerms && (
              <>
                <Separator className="my-4" />
                <div className="text-xs">
                  <span className="text-[#94a4a1]">Condições de pagamento</span>
                  <p className="mt-1.5 leading-relaxed whitespace-pre-wrap text-[#7d8e8b]">
                    {proposal.paymentTerms}
                  </p>
                </div>
              </>
            )}

            {proposal.notes && (
              <>
                <Separator className="my-4" />
                <div className="text-xs">
                  <span className="text-[#94a4a1]">Observações</span>
                  <p className="mt-1.5 leading-relaxed whitespace-pre-wrap text-[#7d8e8b]">
                    {proposal.notes}
                  </p>
                </div>
              </>
            )}
          </Card>
        </div>
      </div>
    </section>
  );
}
