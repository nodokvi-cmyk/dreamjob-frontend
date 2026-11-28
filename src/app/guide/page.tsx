import type { Metadata } from "next";
import { GuideSteps, GuideSwitch } from "@/components/guide/GuideSteps";
import { GUIDE_AUDIENCE_LABELS, guideHref, parseGuideAudience, parseGuideStep } from "@/lib/guide";
import { canonicalFor, openGraphFor } from "@/lib/site";

const DESCRIPTIONS = {
  jobSeekers: "How to find a job on GetDreamJob: create an account, search vacancies, apply and follow your applications.",
  companies: "How to hire on GetDreamJob: set up your company, post vacancies, review applicants and invite job seekers.",
} as const;

export async function generateMetadata({ searchParams }: PageProps<"/guide">): Promise<Metadata> {
  const audience = parseGuideAudience(await searchParams);
  const canonical = guideHref(audience);
  const title = `How it works for ${GUIDE_AUDIENCE_LABELS[audience].toLowerCase()}`;
  return {
    title,
    description: DESCRIPTIONS[audience],
    alternates: canonicalFor(canonical),
    openGraph: openGraphFor(canonical, { title, description: DESCRIPTIONS[audience] }),
  };
}

export default async function GuidePage({ searchParams }: PageProps<"/guide">) {
  const params = await searchParams;
  const audience = parseGuideAudience(params);
  const step = parseGuideStep(params, audience);

  return (
    <>
      <div className="border-b border-border bg-card">
        <div className="mx-auto w-full max-w-7xl px-4 pt-10 pb-8 sm:px-6 md:pt-12 lg:px-8">
          <div className="flex max-w-5xl flex-col gap-5">
            <h1 className="font-display text-[clamp(2.5rem,6vw,3.75rem)] leading-[0.95] font-bold tracking-[-0.02em] uppercase">
              How it works
            </h1>
            <p className="max-w-prose text-[1.1rem] leading-relaxed text-muted-foreground">
              GetDreamJob connects job seekers and approved employers in Georgia. Pick your side to see
              the stops along the way.
            </p>
            <GuideSwitch active={audience} />
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-7xl px-4 pt-8 pb-16 sm:px-6 lg:px-8">
        <div className="max-w-6xl">
          <GuideSteps audience={audience} step={step} />
        </div>
      </div>
    </>
  );
}
