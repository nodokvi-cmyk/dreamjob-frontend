"use client";

import { RotateCwIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { PAY_CURRENCY_DEFAULT } from "@/lib/vacancyQuery";

function EndOfLine({ broken = false }: { broken?: boolean }) {
  return (
    <div aria-hidden className="flex items-center">
      <span className="h-1.5 w-14 rounded-full bg-border" />
      <span
        className={
          broken
            ? "size-6 rounded-full border-[5px] border-line-amber bg-background"
            : "size-6 rounded-full border-[5px] border-foreground bg-background"
        }
      />
      <span className="h-1.5 w-14 rounded-full border-2 border-dashed border-muted-foreground/50" />
    </div>
  );
}

export function ListMessage({
  title,
  body,
  action,
  broken,
  titleAs: Title = "h2",
}: {
  title: string;
  body: ReactNode;
  action: ReactNode;
  broken?: boolean;
  titleAs?: "h1" | "h2";
}) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border px-6 py-14 text-center">
      <EndOfLine broken={broken} />
      <Title className="font-display text-3xl font-bold tracking-[-0.01em] uppercase">{title}</Title>
      <p className="max-w-md text-[1.05rem] text-muted-foreground">{body}</p>
      <div className="mt-1 flex flex-wrap justify-center gap-3">{action}</div>
    </div>
  );
}

export function PayCurrencyEmpty({
  items,
  title,
  sortHref,
  sortLabel,
}: {
  items: string;
  title: string;
  sortHref: string;
  sortLabel: string;
}) {
  return (
    <ListMessage
      title={title}
      body={`No ${items} paid in ${PAY_CURRENCY_DEFAULT} match. Pick another currency, or ${sortLabel.toLowerCase()} to see the rest.`}
      action={
        <Button asChild size="lg">
          <Link href={sortHref}>{sortLabel}</Link>
        </Button>
      }
    />
  );
}

export function EmptyResults({
  clearHref,
  filtered,
  past = false,
  pastHref,
  newestHref,
}: {
  clearHref: string;
  filtered: boolean;
  past?: boolean;
  pastHref?: string;
  newestHref?: string;
}) {
  if (newestHref) {
    return (
      <PayCurrencyEmpty
        items="vacancies"
        title="No vacancies on this line"
        sortHref={newestHref}
        sortLabel="Sort by newest"
      />
    );
  }
  if (pastHref && !past && !filtered) {
    return (
      <ListMessage
        title="No open vacancies right now"
        body="This company has nothing open at the moment. Closed and expired vacancies are in its past list."
        action={
          <Button asChild size="lg">
            <Link href={pastHref}>See past vacancies</Link>
          </Button>
        }
      />
    );
  }
  if (past && !filtered) {
    return (
      <ListMessage
        title="No past vacancies yet"
        body="Closed and expired vacancies from this company appear here."
        action={
          <Button asChild size="lg">
            <Link href={clearHref}>See open vacancies</Link>
          </Button>
        }
      />
    );
  }
  return (
    <ListMessage
      title={filtered ? "No vacancies on this line" : "No vacancies yet"}
      body={
        filtered
          ? "Nothing matches these filters right now. Clear them, or try a broader keyword or another city."
          : "Published vacancies appear here as soon as our team approves them. Check back soon."
      }
      action={
        filtered ? (
          <Button asChild size="lg">
            <Link href={clearHref}>Clear filters</Link>
          </Button>
        ) : null
      }
    />
  );
}

export function PastLastPage({ href }: { href: string }) {
  return (
    <ListMessage
      title="End of the line"
      body="This page is past the last result. The list may have changed since the link was made."
      action={
        <Button asChild size="lg">
          <Link href={href}>Back to page 1</Link>
        </Button>
      }
    />
  );
}

type RetryProps = { onRetry: () => void; retrying: boolean } | { onRetry?: undefined; retrying?: undefined };

export function ResultsError({
  title = "The list didn't load",
  body = "We couldn't reach GetDreamJob just now. Check your connection, then try again.",
  onRetry,
  retrying = false,
  fadedByList = false,
}: {
  title?: string;
  body?: string;
  fadedByList?: boolean;
} & RetryProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const busy = pending || retrying;
  const [wasBusy, setWasBusy] = useState(busy);
  const [failedTries, setFailedTries] = useState(0);
  if (busy !== wasBusy) {
    setWasBusy(busy);
    if (!busy) setFailedTries((count) => count + 1);
  }
  const retry = () => {
    if (busy) return;
    startTransition(() => (onRetry ? onRetry() : router.refresh()));
  };
  return (
    <div role="alert">
      <ListMessage
        broken
        title={title}
        body={body}
        action={
          <Button
            size="lg"
            aria-disabled={busy}
            onClick={retry}
            className={cn(busy && "pointer-events-none", busy && !fadedByList && "opacity-50")}
          >
            <RotateCwIcon aria-hidden className={busy ? "motion-safe:animate-spin" : undefined} />
            {busy ? "Trying again…" : "Try again"}
          </Button>
        }
      />
      <p className="sr-only">
        {failedTries === 0
          ? ""
          : failedTries === 1
            ? "Tried again, it still didn't load."
            : `Tried again ${failedTries} times, it still didn't load.`}
      </p>
    </div>
  );
}

export function VacancyListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div aria-hidden className="relative flex flex-col">
      <span className="absolute top-6 bottom-6 left-[11px] w-1.5 -translate-x-1/2 rounded-full bg-border sm:left-[15px]" />
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="relative flex gap-4 py-1.5 sm:gap-5">
          <span className="relative z-10 mt-[22px] size-[22px] shrink-0 rounded-full border-[5px] border-border bg-background sm:mt-6 sm:ml-1" />
          <div className="flex flex-1 flex-col gap-3 px-4 py-4 sm:grid sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-x-8 sm:px-5">
            <div className="flex flex-col gap-3">
              <Skeleton className="h-6 w-[min(22rem,80%)]" />
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-4 w-[min(18rem,70%)]" />
            </div>
            <div className="flex flex-col gap-2 sm:items-end">
              <Skeleton className="h-6 w-36" />
              <Skeleton className="h-4 w-28" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
