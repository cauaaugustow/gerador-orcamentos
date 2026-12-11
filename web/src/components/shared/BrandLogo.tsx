import { cn } from "@/lib/utils";

type BrandLogoProps = {
  light?: boolean;
  className?: string;
};

export function BrandLogo({ light = false, className }: BrandLogoProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-2.5 font-heading text-[26px] font-extrabold tracking-[-0.08em]",
        light ? "text-white" : "text-foreground",
        className,
      )}
    >
      <span
        className={cn(
          "inline-grid size-[39px] place-items-center rounded-xl pr-1 font-heading text-[22px] font-extrabold tracking-[-0.13em]",
          light ? "bg-white text-primary" : "bg-primary text-white",
        )}
      >
        O.
      </span>
      <span>
        orça<span className="text-[#ee9a60]">.</span>
      </span>
    </div>
  );
}
