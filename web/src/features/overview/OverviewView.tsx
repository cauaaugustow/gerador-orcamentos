import { ArrowRight, FileText, Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ProposalTable } from "@/features/proposals/ProposalTable";
import { formatMoney } from "@/lib/client/formatters";
import type { Client, Proposal, User } from "@/types/domain";

type OverviewViewProps = {
  user: User;
  clients: Client[];
  proposals: Proposal[];
  onNewProposal: () => void;
  onViewAllProposals: () => void;
  onOpenProposal: (id: string) => void;
};

export function OverviewView({
  user,
  clients,
  proposals,
  onNewProposal,
  onViewAllProposals,
  onOpenProposal,
}: OverviewViewProps) {
  const totalValue = proposals.reduce((sum, proposal) => sum + proposal.totalCents, 0);

  return (
    <section className="mx-auto max-w-[1450px] px-5 pt-7 pb-16 md:px-7 md:pt-9 lg:px-11 lg:pt-11 lg:pb-20">
      <div className="mb-7 flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
        <div>
          <span className="text-[11px] font-extrabold tracking-[0.15em] text-brand-eyebrow">
            SEU PAINEL
          </span>
          <h1 className="mt-2 mb-1 text-[27px] leading-tight font-extrabold md:text-[31px]">
            Olá, {user.name.split(" ")[0]} <span className="text-[#e8ab79]">✳</span>
          </h1>
          <p className="text-[13px] text-muted-foreground">
            Um resumo do que está acontecendo por aqui.
          </p>
        </div>
        <Button onClick={onNewProposal}>
          <Plus className="size-[18px]" strokeWidth={1.8} /> Novo orçamento
        </Button>
      </div>

      <div className="relative flex min-h-[195px] items-center overflow-hidden rounded-2xl bg-[linear-gradient(105deg,#194e50_0%,#245f5d_100%)] p-7 text-white md:min-h-[230px] md:px-10 md:py-8">
        <div className="relative z-10">
          <span className="text-[10px] font-extrabold tracking-[0.16em] text-[#f4bb90]">
            SEU PRÓXIMO PROJETO COMEÇA AQUI
          </span>
          <h2 className="mt-3 mb-2 text-[27px] leading-[1.22] font-extrabold">
            Boas propostas abrem
            <br />
            novas portas.
          </h2>
          <p className="text-xs text-[#d0e0dc]">
            Crie orçamentos detalhados e mantenha tudo organizado.
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onNewProposal}
            className="mt-5 h-auto rounded-lg bg-white px-3.5 py-2 text-[11px] font-extrabold text-primary hover:bg-white/90"
          >
            Criar orçamento <ArrowRight className="size-4" strokeWidth={1.8} />
          </Button>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-[5%] h-full w-[330px] opacity-20 md:-right-10 md:opacity-65 lg:right-[5%] lg:opacity-100"
        >
          <span className="absolute top-[51px] left-[39px] block h-[176px] w-[150px] -rotate-16 rounded-[9px] bg-[#e4eee8] shadow-[0_14px_35px_rgba(0,0,0,0.15)]" />
          <span className="absolute top-[37px] left-[98px] block h-[176px] w-[150px] rotate-9 rounded-[9px] bg-white px-5 py-7 shadow-[0_14px_35px_rgba(0,0,0,0.15)]">
            <i className="mb-3 block h-1.5 w-full rounded-[5px] bg-[#dce8e4]" />
            <i className="mb-3 block h-1.5 w-2/3 rounded-[5px] bg-[#dce8e4]" />
            <i className="mt-8 mb-3 block h-1.5 w-full rounded-[5px] bg-[#dce8e4]" />
            <b className="mt-7 block h-[11px] w-[58%] rounded-[5px] bg-[#e9ad76]" />
          </span>
          <span className="absolute right-0 -bottom-7 block size-[84px] rounded-full bg-[#f5b681] opacity-90" />
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-2.5 md:grid-cols-3 md:gap-4">
        <Card className="grid grid-cols-[36px_1fr] items-start gap-x-3 gap-y-1 p-3.5 md:flex md:flex-col md:gap-2 md:p-5">
          <span className="row-span-3 grid size-9 place-items-center rounded-[9px] bg-[#fff0e4] text-[#d4894f] md:mb-2">
            <FileText className="size-5" strokeWidth={1.8} />
          </span>
          <span className="text-xs font-semibold text-[#778789]">Total em orçamentos</span>
          <strong className="font-heading text-xl font-extrabold tracking-[-0.05em] md:text-[25px]">
            {formatMoney(totalValue)}
          </strong>
          <small className="hidden text-[11px] text-[#a5b0af] md:block">
            Soma de todos os orçamentos
          </small>
        </Card>

        <Card className="grid grid-cols-[36px_1fr] items-start gap-x-3 gap-y-1 p-3.5 md:flex md:flex-col md:gap-2 md:p-5">
          <span className="row-span-3 grid size-9 place-items-center rounded-[9px] bg-[#eaf3f8] text-[#5b8da8] md:mb-2">
            <FileText className="size-5" strokeWidth={1.8} />
          </span>
          <span className="text-xs font-semibold text-[#778789]">Orçamentos criados</span>
          <strong className="font-heading text-xl font-extrabold tracking-[-0.05em] md:text-[25px]">
            {proposals.length}
          </strong>
          <small className="hidden text-[11px] text-[#a5b0af] md:block">
            Registrados na sua conta
          </small>
        </Card>

        <Card className="grid grid-cols-[36px_1fr] items-start gap-x-3 gap-y-1 p-3.5 md:flex md:flex-col md:gap-2 md:p-5">
          <span className="row-span-3 grid size-9 place-items-center rounded-[9px] bg-[#e9f5ed] text-[#5c9d75] md:mb-2">
            <Users className="size-5" strokeWidth={1.8} />
          </span>
          <span className="text-xs font-semibold text-[#778789]">Clientes cadastrados</span>
          <strong className="font-heading text-xl font-extrabold tracking-[-0.05em] md:text-[25px]">
            {clients.length}
          </strong>
          <small className="hidden text-[11px] text-[#a5b0af] md:block">Na sua carteira</small>
        </Card>
      </div>

      <div className="mt-10 mb-4 flex items-center justify-between gap-4">
        <div>
          <h2 className="mb-1 text-[17px] font-bold">Orçamentos recentes</h2>
          <p className="text-xs text-[#97a4a3]">Acompanhe suas últimas propostas</p>
        </div>
        <Button
          type="button"
          variant="link"
          size="sm"
          onClick={onViewAllProposals}
          className="h-auto p-0 text-xs font-extrabold"
        >
          Ver todos <ArrowRight className="size-4" strokeWidth={1.8} />
        </Button>
      </div>

      <ProposalTable proposals={proposals.slice(0, 5)} onOpen={onOpenProposal} />
    </section>
  );
}
