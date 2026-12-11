import { ArrowRight, FileText } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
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

type ProposalTableProps = {
  proposals: Proposal[];
  onOpen: (id: string) => void;
};

export function ProposalTable({ proposals, onOpen }: ProposalTableProps) {
  return (
    <Card className="overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="border-t-0">
            <TableHead>ORÇAMENTO</TableHead>
            <TableHead>CLIENTE</TableHead>
            <TableHead>DATA</TableHead>
            <TableHead>STATUS</TableHead>
            <TableHead className="text-right">VALOR</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {proposals.map((proposal) => (
            <TableRow
              key={proposal.id}
              onClick={() => onOpen(proposal.id)}
              className="cursor-pointer hover:bg-[#f8fbfa]"
            >
              <TableCell>
                <div className="flex items-center gap-2.5 font-bold text-[#294143]">
                  <span className="grid size-[30px] shrink-0 place-items-center rounded-lg bg-[#edf5f2] text-[#3c8179]">
                    <FileText className="size-[18px]" strokeWidth={1.8} />
                  </span>
                  <span>
                    <strong className="block text-xs font-bold text-[#294143]">
                      {proposal.title}
                    </strong>
                    <small className="mt-0.5 block text-[10px] font-normal text-[#9aa8a8]">
                      #{formatProposalCode(proposal.code)}
                    </small>
                  </span>
                </div>
              </TableCell>
              <TableCell>{proposal.client.name}</TableCell>
              <TableCell>{formatDate(proposal.createdAt)}</TableCell>
              <TableCell>
                <Badge variant="status" className="px-2.5 py-1 text-[10px]">
                  {statusNames[proposal.status] ?? proposal.status}
                </Badge>
              </TableCell>
              <TableCell className="text-right font-extrabold text-[#294143]">
                {formatMoney(proposal.totalCents)}
              </TableCell>
              <TableCell>
                <ArrowRight className="size-4" strokeWidth={1.8} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {proposals.length === 0 && (
        <EmptyState
          icon={FileText}
          title="Nenhum orçamento ainda"
          text="Crie sua primeira proposta para começar a acompanhar seus projetos."
        />
      )}
    </Card>
  );
}
