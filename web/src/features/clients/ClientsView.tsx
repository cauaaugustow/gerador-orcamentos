import type { FormEvent } from "react";
import { Plus, Users } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ClientForm } from "@/features/clients/ClientForm";
import { formatDate } from "@/lib/client/formatters";
import type { Client } from "@/types/domain";

type ClientsViewProps = {
  clients: Client[];
  busy: boolean;
  showForm: boolean;
  onToggleForm: () => void;
  onCloseForm: () => void;
  onCreateClient: (event: FormEvent<HTMLFormElement>) => void;
};

export function ClientsView({
  clients,
  busy,
  showForm,
  onToggleForm,
  onCloseForm,
  onCreateClient,
}: ClientsViewProps) {
  return (
    <section className="mx-auto max-w-[1450px] px-5 pt-7 pb-16 md:px-7 md:pt-9 lg:px-11 lg:pt-11 lg:pb-20">
      <div className="mb-7 flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
        <div>
          <span className="text-[11px] font-extrabold tracking-[0.15em] text-brand-eyebrow">
            RELACIONAMENTO
          </span>
          <h1 className="mt-2 mb-1 text-[27px] leading-tight font-extrabold md:text-[31px]">
            Clientes
          </h1>
          <p className="text-[13px] text-muted-foreground">
            Todos os seus contatos em um só lugar.
          </p>
        </div>
        <Button onClick={onToggleForm}>
          <Plus className="size-[18px]" strokeWidth={1.8} /> Novo cliente
        </Button>
      </div>

      {showForm && <ClientForm busy={busy} onSubmit={onCreateClient} onCancel={onCloseForm} />}

      <div className="mt-10 mb-4 flex items-center justify-between gap-4">
        <div>
          <h2 className="mb-1 flex items-center gap-2 text-[17px] font-bold">
            Seus clientes
            <Badge variant="secondary">{clients.length}</Badge>
          </h2>
          <p className="text-xs text-[#97a4a3]">Contatos cadastrados na sua conta</p>
        </div>
      </div>

      <Card className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-t-0">
              <TableHead>NOME</TableHead>
              <TableHead>E-MAIL</TableHead>
              <TableHead>TELEFONE</TableHead>
              <TableHead>CADASTRO</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {clients.map((client) => (
              <TableRow key={client.id}>
                <TableCell>
                  <div className="flex items-center gap-2.5 font-bold text-[#294143]">
                    <span className="grid size-[30px] shrink-0 place-items-center rounded-lg bg-[#e9f1ed] text-xs text-[#32756a]">
                      {client.name.charAt(0).toUpperCase()}
                    </span>
                    {client.name}
                  </div>
                </TableCell>
                <TableCell>{client.email || "—"}</TableCell>
                <TableCell>{client.phone || "—"}</TableCell>
                <TableCell>{formatDate(client.createdAt)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {clients.length === 0 && (
          <EmptyState
            icon={Users}
            title="Nenhum cliente ainda"
            text="Cadastre seu primeiro cliente para começar a criar orçamentos."
          />
        )}
      </Card>
    </section>
  );
}
