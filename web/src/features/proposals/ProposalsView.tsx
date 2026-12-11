import type { FormEvent } from "react";
import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProposalForm } from "@/features/proposals/ProposalForm";
import { ProposalTable } from "@/features/proposals/ProposalTable";
import type { Client, ItemInput, Proposal } from "@/types/domain";

type ProposalsViewProps = {
  clients: Client[];
  proposals: Proposal[];
  items: ItemInput[];
  busy: boolean;
  showForm: boolean;
  onItemsChange: (items: ItemInput[]) => void;
  onToggleForm: () => void;
  onCloseForm: () => void;
  onCreateProposal: (event: FormEvent<HTMLFormElement>) => void;
  onCreateClientFirst: () => void;
  onOpenProposal: (id: string) => void;
};

export function ProposalsView({
  clients,
  proposals,
  items,
  busy,
  showForm,
  onItemsChange,
  onToggleForm,
  onCloseForm,
  onCreateProposal,
  onCreateClientFirst,
  onOpenProposal,
}: ProposalsViewProps) {
  return (
    <section className="mx-auto max-w-[1450px] px-5 pt-7 pb-16 md:px-7 md:pt-9 lg:px-11 lg:pt-11 lg:pb-20">
      <div className="mb-7 flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
        <div>
          <span className="text-[11px] font-extrabold tracking-[0.15em] text-brand-eyebrow">
            PROPOSTAS
          </span>
          <h1 className="mt-2 mb-1 text-[27px] leading-tight font-extrabold md:text-[31px]">
            Orçamentos
          </h1>
          <p className="text-[13px] text-muted-foreground">
            Crie e acompanhe suas propostas comerciais.
          </p>
        </div>
        <Button onClick={onToggleForm}>
          <Plus className="size-[18px]" strokeWidth={1.8} /> Novo orçamento
        </Button>
      </div>

      {showForm && (
        <ProposalForm
          clients={clients}
          items={items}
          busy={busy}
          onItemsChange={onItemsChange}
          onSubmit={onCreateProposal}
          onCancel={onCloseForm}
          onCreateClientFirst={onCreateClientFirst}
        />
      )}

      <div className="mt-10 mb-4 flex items-center justify-between gap-4">
        <div>
          <h2 className="mb-1 flex items-center gap-2 text-[17px] font-bold">
            Suas propostas
            <Badge variant="secondary">{proposals.length}</Badge>
          </h2>
          <p className="text-xs text-[#97a4a3]">Orçamentos registrados na sua conta</p>
        </div>
      </div>

      <ProposalTable proposals={proposals} onOpen={onOpenProposal} />
    </section>
  );
}
