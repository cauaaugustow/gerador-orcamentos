import { ChevronLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, formatMoney, formatProposalCode, statusNames } from "@/lib/client/formatters";
import type { Proposal } from "@/types/domain";

type ProposalDetailProps = {
  proposal: Proposal;
  onBack: () => void;
};

export function ProposalDetail({ proposal, onBack }: ProposalDetailProps) {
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
          <span className="text-[11px] font-extrabold tracking-[0.15em] text-brand-eyebrow">
            ORÇAMENTO Nº {formatProposalCode(proposal.code)}
          </span>
          <h1 className="mt-2 mb-1 text-[27px] leading-tight font-extrabold md:text-[31px]">
            {proposal.title}
          </h1>
          <p className="text-[13px] text-muted-foreground">
            Para {proposal.client.name} · Criado em {formatDate(proposal.createdAt)}
          </p>
        </div>
        <Badge variant="status" className="px-3 py-1.5">
          {statusNames[proposal.status] ?? proposal.status}
        </Badge>
      </div>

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
