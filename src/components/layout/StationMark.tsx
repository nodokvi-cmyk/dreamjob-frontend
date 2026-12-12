import { cn } from "@/lib/utils";

export function StationMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden
      className={cn("size-9 shrink-0", className)}
    >
      <path
        d="M3 29H10V22H17V15H24V10"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.4"
        strokeLinejoin="miter"
      />
      <path d="M24 2L30 10.5H18Z" fill="var(--line-scarlet)" />
    </svg>
  );
}

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", compact && "max-[22.5rem]:gap-2", className)}>
      <StationMark className={compact ? "max-[22.5rem]:size-7" : undefined} />
      <span
        className={cn(
          "font-display text-[1.6rem] leading-none font-bold tracking-[0.005em] whitespace-nowrap",
          compact && "max-[22.5rem]:text-[1.45rem]",
        )}
      >
        <span className="text-line-scarlet">Get</span>DreamJob
      </span>
    </span>
  );
}
