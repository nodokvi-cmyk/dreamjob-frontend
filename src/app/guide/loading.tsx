import { Skeleton } from "@/components/ui/skeleton";

export default function GuideLoading() {
  return (
    <div role="status" aria-label="Loading the guide">
      <div className="border-b border-border bg-card">
        <div className="mx-auto w-full max-w-7xl px-4 pt-10 pb-8 sm:px-6 md:pt-12 lg:px-8">
          <div className="flex max-w-5xl flex-col gap-5">
            <h1 className="font-display text-[clamp(2.5rem,6vw,3.75rem)] leading-[0.95] font-bold tracking-[-0.02em] uppercase">
              How it works
            </h1>
            <Skeleton className="h-7 w-full max-w-xl" />
            <Skeleton className="h-12 w-72 rounded-xl" />
          </div>
        </div>
      </div>
      <div className="mx-auto w-full max-w-7xl px-4 pt-8 pb-16 sm:px-6 lg:px-8">
        <div className="grid max-w-6xl gap-6 md:grid-cols-[17rem_minmax(0,1fr)] lg:grid-cols-[19rem_minmax(0,1fr)] lg:gap-8">
          <Skeleton className="h-12 w-full rounded-2xl md:h-[26rem]" />
          <Skeleton className="h-[34rem] w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
