import { NEGOTIABLE, formatSalaryAmount, type SalaryRange } from "@/lib/vacancy";
import { cn } from "@/lib/utils";

export function Salary({
  range,
  className,
  negotiableClassName,
}: {
  range: SalaryRange;
  className?: string;
  negotiableClassName?: string;
}) {
  const amount = formatSalaryAmount(range);
  if (amount === null) {
    return (
      <span className={cn("font-display leading-none font-bold tabular italic text-muted-foreground", className, negotiableClassName)}>
        {NEGOTIABLE}
      </span>
    );
  }
  return (
    <span className={cn("font-display leading-none font-bold tabular", className)}>
      {amount}{" "}
      <span className="text-[max(0.72em,0.7rem)] font-semibold tracking-[0.04em] opacity-65">{range.currency}</span>
    </span>
  );
}
