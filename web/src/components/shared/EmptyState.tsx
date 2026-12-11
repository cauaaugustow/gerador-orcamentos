import type { LucideIcon } from "lucide-react";

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  text: string;
};

export function EmptyState({ icon: IconComponent, title, text }: EmptyStateProps) {
  return (
    <div className="px-5 py-14 text-center text-[#90a09e]">
      <span className="mx-auto mb-3.5 grid size-12 place-items-center rounded-[13px] bg-[#edf5f2] text-[#56918b]">
        <IconComponent className="size-6" strokeWidth={1.8} aria-hidden="true" />
      </span>
      <h3 className="mb-1.5 text-[15px] font-bold text-[#3b5658]">{title}</h3>
      <p className="mx-auto max-w-[310px] text-xs leading-relaxed">{text}</p>
    </div>
  );
}
