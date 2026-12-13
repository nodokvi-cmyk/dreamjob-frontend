import Link from "next/link";
import { STATUS_DOT } from "@/components/dashboard/VacancyStatus";
import { StatusRow } from "@/components/layout/StatusRow";
import { cn } from "@/lib/utils";
import { STATUS_LABELS } from "@/lib/vacancy";
import type { VacancyStatus } from "@/types";

interface StatusLineProps<S extends VacancyStatus> {
  statuses: readonly S[];
  active: S | undefined;
  href: (status: S | undefined) => string;
}

export function StatusLine<S extends VacancyStatus>({ statuses, active: current, href }: StatusLineProps<S>) {
  const stops: readonly (S | undefined)[] = [undefined, ...statuses];
  return (
    <StatusRow activeKey={current ?? "all"}>
      <div className="relative w-max">
          <span aria-hidden className="absolute top-1/2 right-4 left-4 h-1 -translate-y-1/2 rounded-full bg-border" />
        <ul className="relative flex w-max items-center gap-2">
          {stops.map((status) => {
            const active = current === status;
            return (
              <li key={status ?? "all"} className="relative">
                <Link
                  href={href(status)}
                  scroll={false}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-10 items-center gap-2 rounded-full border px-3.5 transit-label text-[0.85rem] whitespace-nowrap transition-colors duration-150",
                    active
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-background text-muted-foreground hover:border-foreground/40 hover:text-foreground",
                  )}
                >
                  {status ? (
                    <span aria-hidden className={cn("size-3 rounded-full border-[3px]", STATUS_DOT[status])} />
                  ) : null}
                  {status ? STATUS_LABELS[status] : "All"}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </StatusRow>
  );
}
