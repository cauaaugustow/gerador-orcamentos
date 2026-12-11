import {
  ArrowRight,
  FileText,
  LayoutGrid,
  LogOut,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { User, View } from "@/types/domain";

type SidebarProps = {
  user: User;
  view: View;
  onNavigate: (next: View) => void;
  onNewProposal: () => void;
  onLogout: () => void;
};

const navItems: ReadonlyArray<{ key: View; icon: LucideIcon; label: string }> = [
  { key: "overview", icon: LayoutGrid, label: "Visão geral" },
  { key: "clients", icon: Users, label: "Clientes" },
  { key: "proposals", icon: FileText, label: "Orçamentos" },
];

export function Sidebar({ user, view, onNavigate, onNewProposal, onLogout }: SidebarProps) {
  return (
    <aside className="flex flex-col border-b border-border bg-card px-4 pt-3.5 pb-0 md:sticky md:top-0 md:h-screen md:border-r md:border-b-0 md:px-4 md:pt-8 md:pb-4">
      <BrandLogo className="mb-3.5 text-xl md:mb-14 md:px-3.5 md:text-[26px] [&_span:first-child]:size-8 [&_span:first-child]:text-lg md:[&_span:first-child]:size-[39px] md:[&_span:first-child]:text-[22px]" />

      <div className="mb-3.5 hidden px-4 text-[10px] font-extrabold tracking-[0.14em] text-[#9caaab] md:block">
        MENU PRINCIPAL
      </div>

      <nav
        aria-label="Principal"
        className="flex gap-1 overflow-x-auto pb-2 md:grid md:gap-1.5 md:overflow-visible md:pb-0"
      >
        {navItems.map(({ key, icon: IconComponent, label }) => {
          const active = view === key;
          return (
            <Button
              key={key}
              type="button"
              variant="ghost"
              onClick={() => onNavigate(key)}
              className={cn(
                "h-auto w-auto justify-start gap-2 rounded-[9px] px-2.5 py-2.5 text-[11px] font-bold md:w-full md:gap-3.5 md:px-4 md:py-3 md:text-[13px]",
                active
                  ? "bg-secondary text-primary hover:bg-secondary hover:text-primary"
                  : "text-[#6d8081]",
              )}
            >
              <IconComponent className="size-4 md:size-5" strokeWidth={1.8} />
              {label}
            </Button>
          );
        })}
      </nav>

      <div className="mt-auto hidden md:block">
        <div className="mx-1 mb-4 flex flex-col items-start gap-2.5 rounded-xl bg-muted px-4 py-5 text-primary">
          <Sparkles className="size-5" strokeWidth={1.8} />
          <strong className="font-heading text-[13px] font-extrabold">Pronto para criar?</strong>
          <span className="text-[11px] leading-relaxed text-[#6c8580]">
            Um bom orçamento é o primeiro passo de um novo projeto.
          </span>
          <button
            type="button"
            onClick={onNewProposal}
            className="flex items-center gap-1.5 py-1 text-[11px] font-extrabold text-primary hover:underline"
          >
            Novo orçamento <ArrowRight className="size-4" strokeWidth={1.8} />
          </button>
        </div>

        <Separator />

        <button
          type="button"
          onClick={onLogout}
          title="Sair da conta"
          className="flex w-full items-center gap-2.5 bg-card px-2 pt-4 pb-1 text-left text-[#769092] transition-colors hover:text-foreground"
        >
          <Avatar>
            <AvatarFallback>{user.name.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
          <span className="grid min-w-0 flex-1 gap-0.5">
            <strong className="truncate text-xs font-bold text-[#294347]">{user.name}</strong>
            <small className="text-[10px]">Sair da conta</small>
          </span>
          <LogOut className="size-[18px]" strokeWidth={1.8} />
        </button>
      </div>
    </aside>
  );
}
