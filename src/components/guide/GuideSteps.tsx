import Link from "next/link";
import { ArrowRight } from "lucide-react";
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

const LINE_INK: Record<GuideAudience, { rail: string; station: string }> = {
  jobSeekers: { rail: "bg-line-cobalt", station: "border-line-cobalt" },
  companies: { rail: "bg-line-scarlet", station: "border-line-scarlet" },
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
            <span aria-hidden className={cn("size-2 rounded-full", LINE_INK[audience].rail)} />
            {GUIDE_AUDIENCE_LABELS[audience]}
          </Link>
        );
      })}
    </nav>
  );
}

export function GuideSteps({ audience }: { audience: GuideAudience }) {
  const steps = GUIDE_STEPS[audience];
  const ink = LINE_INK[audience];
  return (
    <ol className="flex flex-col">
      {steps.map((step, index) => {
        const last = index === steps.length - 1;
        return (
          <li key={step.title} className="relative grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 sm:gap-x-6">
            {last ? null : (
              <span aria-hidden className={cn("absolute top-10 bottom-0 left-[1.125rem] w-1", ink.rail)} />
            )}
            <span
              aria-hidden
              className={cn(
                "tabular relative grid size-10 place-items-center rounded-full border-4 bg-card font-display text-lg font-bold",
                ink.station,
              )}
            >
              {index + 1}
            </span>
            <div
              className={cn(
                "grid grid-cols-[minmax(0,1fr)] gap-5 pt-1 md:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] md:gap-8",
                last ? "pb-0" : "pb-12",
              )}
            >
              <div className="flex flex-col items-start gap-3">
                <h3 className="font-display text-2xl leading-tight font-bold tracking-[-0.01em] uppercase">
                  <span className="sr-only">Step {index + 1}: </span>
                  {step.title}
                </h3>
                <p className="max-w-prose text-[1.05rem] leading-relaxed text-muted-foreground">{step.body}</p>
                <Button asChild variant="outline" size="sm">
                  <Link href={step.link.href}>
                    {step.link.label}
                    <ArrowRight />
                  </Link>
                </Button>
              </div>
              <GuideSketch name={step.sketch} />
            </div>
          </li>
        );
      })}
    </ol>
  );
}
