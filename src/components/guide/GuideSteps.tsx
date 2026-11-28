import Link from "next/link";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import { GuideSketch } from "@/components/guide/GuideSketch";
import { Button } from "@/components/ui/button";
import {
  GUIDE_AUDIENCE_LABELS,
  GUIDE_AUDIENCES,
  GUIDE_STEPS,
  guideHref,
  type GuideAudience,
} from "@/lib/guide";
import { cn } from "@/lib/utils";

const LINE_INK: Record<GuideAudience, { dot: string; station: string; current: string; text: string }> = {
  jobSeekers: {
    dot: "bg-line-cobalt",
    station: "border-line-cobalt/50",
    current: "border-line-cobalt bg-line-cobalt text-white",
    text: "text-cobalt-ink",
  },
  companies: {
    dot: "bg-line-scarlet",
    station: "border-line-scarlet/50",
    current: "border-line-scarlet bg-line-scarlet text-white",
    text: "text-line-scarlet",
  },
};

export function GuideSwitch({ active }: { active: GuideAudience }) {
  return (
    <nav aria-label="Guide for" className="flex w-fit gap-1 rounded-xl border border-border bg-background p-1">
      {GUIDE_AUDIENCES.map((audience) => {
        const current = audience === active;
        return (
          <Link
            key={audience}
            href={guideHref(audience)}
            scroll={false}
            aria-current={current ? "page" : undefined}
            className={cn(
              "transit-label flex h-10 items-center gap-2 rounded-lg px-4 text-sm transition-colors",
              current
                ? "bg-enamel text-on-enamel"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <span aria-hidden className={cn("size-2 rounded-full", LINE_INK[audience].dot)} />
            {GUIDE_AUDIENCE_LABELS[audience]}
          </Link>
        );
      })}
    </nav>
  );
}

export function GuideSteps({ audience, step }: { audience: GuideAudience; step: number }) {
  const steps = GUIDE_STEPS[audience];
  const ink = LINE_INK[audience];
  const index = step - 1;
  const current = steps[index];
  const previous = steps[index - 1];
  const next = steps[index + 1];

  return (
    <div className="grid gap-6 md:grid-cols-[17rem_minmax(0,1fr)] lg:grid-cols-[19rem_minmax(0,1fr)] lg:gap-8">
      <nav aria-label={`Steps for ${GUIDE_AUDIENCE_LABELS[audience].toLowerCase()}`} className="min-w-0">
        <ol className="flex justify-between md:flex-col md:justify-start md:gap-1 md:rounded-2xl md:border md:border-border md:bg-card md:p-2">
          {steps.map((item, itemIndex) => {
            const active = itemIndex === index;
            return (
              <li key={item.title}>
                <Link
                  href={guideHref(audience, itemIndex + 1)}
                  scroll={false}
                  aria-current={active ? "step" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-full p-0.5 transition-colors md:rounded-xl md:px-3 md:py-2.5",
                    active
                      ? "bg-enamel text-on-enamel"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "tabular grid size-8 shrink-0 place-items-center rounded-full border-[3px] font-display text-sm font-bold md:size-7",
                      active ? ink.current : ink.station,
                    )}
                  >
                    {itemIndex + 1}
                  </span>
                  <span className="transit-label sr-only text-sm md:not-sr-only">{item.title}</span>
                </Link>
              </li>
            );
          })}
        </ol>
      </nav>

      <section
        aria-labelledby="guide-step-title"
        className="flex min-w-0 flex-col gap-6 rounded-2xl border border-border bg-card p-5 sm:p-8"
      >
        <div className="flex flex-col items-start gap-3">
          <span className={cn("transit-label text-sm", ink.text)}>
            Step {step} of {steps.length}
          </span>
          <h2
            id="guide-step-title"
            className="font-display text-[clamp(1.75rem,4vw,2.25rem)] leading-tight font-bold tracking-[-0.01em] uppercase"
          >
            {current.title}
          </h2>
          <p className="max-w-prose text-[1.05rem] leading-relaxed text-muted-foreground">{current.body}</p>
          <Button asChild variant="outline" size="sm">
            <Link href={current.link.href}>
              {current.link.label}
              <ArrowRightIcon />
            </Link>
          </Button>
        </div>

        <GuideSketch name={current.sketch} />

        <div className="flex items-center justify-between gap-3 border-t border-border pt-5">
          {previous ? (
            <Button asChild variant="outline">
              <Link href={guideHref(audience, step - 1)} scroll={false}>
                <ArrowLeftIcon />
                Back
              </Link>
            </Button>
          ) : (
            <span />
          )}
          {next ? (
            <Button asChild>
              <Link href={guideHref(audience, step + 1)} scroll={false}>
                <span>
                  Next<span className="hidden sm:inline">: {next.title}</span>
                </span>
                <ArrowRightIcon />
              </Link>
            </Button>
          ) : null}
        </div>
      </section>
    </div>
  );
}
