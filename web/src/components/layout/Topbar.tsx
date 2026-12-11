import { formatFullDate } from "@/lib/client/formatters";
import type { View } from "@/types/domain";

type TopbarProps = {
  view: View;
};

const viewTitles: Record<View, string> = {
  overview: "Visão geral",
  clients: "Clientes",
  proposals: "Orçamentos",
};

export function Topbar({ view }: TopbarProps) {
  return (
    <header className="flex h-11 items-center justify-between border-b border-border bg-card px-5 md:h-[74px] md:px-7 lg:px-11">
      <div className="text-[10px] font-extrabold tracking-[0.12em] text-[#9ba8a9]">
        ÁREA DE TRABALHO <span className="px-2.5 text-[#c0cdcb]">/</span>{" "}
        <strong className="text-[#315457]">{viewTitles[view]}</strong>
      </div>
      <span className="hidden text-xs text-[#819192] capitalize md:inline">{formatFullDate()}</span>
    </header>
  );
}
