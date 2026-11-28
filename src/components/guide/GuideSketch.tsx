import type { ReactNode } from "react";
import {
  Bell,
  Building2,
  Check,
  CreditCard,
  FileText,
  Heart,
  Mail,
  Search,
  Send,
  User,
} from "lucide-react";
import type { GuideSketch as SketchName } from "@/lib/guide";
import { cn } from "@/lib/utils";

function Bar({ className }: { className?: string }) {
  return <span className={cn("block h-2 rounded-full bg-foreground/15", className)} />;
}

function Chip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "transit-label inline-flex h-6 items-center gap-1 rounded-md px-2 text-[0.7rem]",
        className,
      )}
    >
      {children}
    </span>
  );
}

function Tile({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground [&_svg]:size-5",
        className,
      )}
    >
      {children}
    </span>
  );
}

function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-2 rounded-lg border border-border bg-card p-3", className)}>
      {children}
    </div>
  );
}

function CardRow({ ink = "border-line-green", heart = false }: { ink?: string; heart?: boolean }) {
  return (
    <Panel className="flex-row items-center gap-3">
      <span className={cn("size-3 shrink-0 rounded-full border-[3px] bg-card", ink)} />
      <Tile className="size-8 [&_svg]:size-4">
        <Building2 />
      </Tile>
      <div className="flex flex-1 flex-col gap-1.5">
        <Bar className="w-3/5 bg-foreground/30" />
        <Bar className="w-2/5" />
      </div>
      {heart ? <Heart className="size-4 fill-line-scarlet text-line-scarlet" /> : null}
    </Panel>
  );
}

function SignUp() {
  return (
    <Panel className="mx-auto w-full max-w-60">
      <Bar className="w-1/2 bg-foreground/30" />
      <span className="flex h-7 items-center gap-2 rounded-md border border-input px-2 text-muted-foreground">
        <Mail className="size-3.5" />
        <Bar className="w-2/3" />
      </span>
      <span className="flex gap-1">
        {Array.from({ length: 6 }, (_, index) => (
          <span key={index} className="h-7 flex-1 rounded-md border border-input" />
        ))}
      </span>
      <Chip className="justify-center bg-primary text-primary-foreground">Continue</Chip>
    </Panel>
  );
}

function Profile() {
  return (
    <Panel className="mx-auto w-full max-w-64">
      <div className="flex items-center gap-3">
        <Tile>
          <User />
        </Tile>
        <div className="flex flex-1 flex-col gap-1.5">
          <Bar className="w-3/4 bg-foreground/30" />
          <Bar className="w-1/2" />
        </div>
      </div>
      <span className="flex items-center gap-2 rounded-md bg-muted px-2 py-1.5">
        <FileText className="size-4 text-line-scarlet" />
        <Bar className="w-1/3" />
        <Chip className="ml-auto h-5 text-success-ink">PDF</Chip>
      </span>
      <span className="flex items-center justify-between">
        <Bar className="w-1/3" />
        <span className="flex h-4 w-7 items-center justify-end rounded-full bg-line-green p-0.5">
          <span className="size-3 rounded-full bg-white" />
        </span>
      </span>
    </Panel>
  );
}

function SearchSketch() {
  return (
    <div className="flex w-full flex-col gap-2">
      <span className="flex h-8 items-center gap-2 rounded-lg border border-input bg-card px-2.5 text-muted-foreground">
        <Search className="size-4" />
        <Bar className="w-1/3" />
      </span>
      <span className="flex gap-1.5">
        <Chip className="bg-line-cobalt/15 text-cobalt-ink">City</Chip>
        <Chip className="bg-muted text-muted-foreground">Category</Chip>
        <Chip className="bg-muted text-muted-foreground">Pay</Chip>
      </span>
      <CardRow />
      <CardRow ink="border-line-amber" />
    </div>
  );
}

function Apply() {
  return (
    <Panel className="w-full">
      <Bar className="w-2/5 bg-foreground/30" />
      <span className="flex flex-col gap-1.5 rounded-md border border-input p-2">
        <Bar className="w-full" />
        <Bar className="w-4/5" />
        <Bar className="w-1/2" />
      </span>
      <span className="flex items-center gap-2">
        <Chip className="bg-muted text-muted-foreground">
          <FileText className="size-3" />
          CV
        </Chip>
        <Chip className="bg-muted text-muted-foreground">
          <FileText className="size-3" />
          Cover letter
        </Chip>
        <Chip className="ml-auto bg-primary text-primary-foreground">
          <Send className="size-3" />
          Apply
        </Chip>
      </span>
    </Panel>
  );
}

function Status() {
  const stops = [
    { label: "Submitted", done: true },
    { label: "Viewed", done: true },
    { label: "Interview", done: true },
    { label: "Accepted", done: false },
  ];
  return (
    <Panel className="w-full gap-4">
      <span className="flex items-center gap-3">
        <Bar className="w-2/5 bg-foreground/30" />
        <Bell className="ml-auto size-4 text-muted-foreground" />
      </span>
      <ol className="grid grid-cols-4">
        {stops.map((stop, index) => (
          <li key={stop.label} className="relative flex flex-col items-center gap-1.5">
            {index > 0 ? (
              <span
                className={cn(
                  "absolute top-1.5 right-1/2 h-1 w-full -translate-y-1/2",
                  stop.done ? "bg-line-cobalt" : "bg-foreground/15",
                )}
              />
            ) : null}
            <span
              className={cn(
                "relative size-3 rounded-full border-[3px] bg-card",
                stop.done ? "border-line-cobalt" : "border-foreground/25",
              )}
            />
            <span className="transit-label text-[0.6rem] text-muted-foreground">{stop.label}</span>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

function Bookmark() {
  return (
    <div className="flex w-full flex-col gap-2">
      <CardRow heart />
      <CardRow heart ink="border-foreground/25" />
      <CardRow ink="border-line-amber" />
    </div>
  );
}

function Publication() {
  return (
    <Panel className="w-full">
      <span className="flex items-center gap-2">
        <Bar className="w-1/2 bg-foreground/30" />
        <Chip className="ml-auto bg-line-green/15 text-success-ink">Live</Chip>
      </span>
      <Bar className="w-full" />
      <Bar className="w-3/4" />
      <span className="flex flex-wrap gap-1.5">
        {["w-12", "w-16", "w-10", "w-14"].map((width) => (
          <span key={width} className={cn("h-5 rounded-md bg-muted", width)} />
        ))}
      </span>
    </Panel>
  );
}

function Invitation() {
  return (
    <Panel className="w-full">
      <span className="flex items-center gap-3">
        <Tile className="size-8 [&_svg]:size-4">
          <Building2 />
        </Tile>
        <span className="flex flex-1 flex-col gap-1.5">
          <Bar className="w-3/5 bg-foreground/30" />
          <Bar className="w-2/5" />
        </span>
      </span>
      <span className="flex flex-col gap-1.5 rounded-md bg-muted p-2">
        <Bar className="w-full" />
        <Bar className="w-2/3" />
      </span>
      <span className="flex justify-end gap-1.5">
        <Chip className="border border-foreground/25 text-foreground">Decline</Chip>
        <Chip className="bg-primary text-primary-foreground">
          <Check className="size-3" />
          Accept
        </Chip>
      </span>
    </Panel>
  );
}

function Plan() {
  return (
    <div className="grid w-full grid-cols-3 gap-2">
      {[
        { ink: "bg-line-green", active: false },
        { ink: "bg-line-cobalt", active: true },
        { ink: "bg-line-amber", active: false },
      ].map((plan) => (
        <Panel
          key={plan.ink}
          className={cn("items-start gap-2.5", plan.active && "border-line-cobalt ring-2 ring-line-cobalt/25")}
        >
          <span className={cn("h-1 w-6 rounded-full", plan.ink)} />
          <Bar className="w-4/5 bg-foreground/30" />
          <Bar className="w-3/5" />
          <Bar className="w-2/3" />
        </Panel>
      ))}
    </div>
  );
}

function Approval() {
  const stops = ["Profile", "Plan", "Review", "Approved"];
  return (
    <Panel className="w-full gap-4">
      <span className="flex items-center gap-3">
        <Tile className="size-8 [&_svg]:size-4">
          <Building2 />
        </Tile>
        <Bar className="w-2/5 bg-foreground/30" />
      </span>
      <ol className="grid grid-cols-4">
        {stops.map((label, index) => (
          <li key={label} className="relative flex flex-col items-center gap-1.5">
            {index > 0 ? (
              <span
                className={cn(
                  "absolute top-1.5 right-1/2 h-1 w-full -translate-y-1/2",
                  index < 3 ? "bg-line-scarlet" : "bg-foreground/15",
                )}
              />
            ) : null}
            <span
              className={cn(
                "relative size-3 rounded-full border-[3px] bg-card",
                index < 2 && "border-line-scarlet",
                index === 2 && "border-line-amber",
                index === 3 && "border-foreground/25",
              )}
            />
            <span className="transit-label text-[0.6rem] text-muted-foreground">{label}</span>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

function Vacancy() {
  return (
    <Panel className="w-full">
      <span className="flex items-center gap-2">
        <Bar className="w-1/2 bg-foreground/30" />
        <Chip className="ml-auto bg-line-amber/20 text-foreground">In review</Chip>
      </span>
      <span className="grid grid-cols-2 gap-1.5">
        <span className="h-6 rounded-md border border-input" />
        <span className="h-6 rounded-md border border-input" />
      </span>
      <span className="h-10 rounded-md border border-input" />
      <span className="flex justify-end gap-1.5">
        <Chip className="border border-foreground/25 text-foreground">Save draft</Chip>
        <Chip className="bg-primary text-primary-foreground">Submit</Chip>
      </span>
    </Panel>
  );
}

function Applicants() {
  const rows = [
    { chip: "New", tone: "bg-line-scarlet/15 text-line-scarlet", edge: "border-l-line-scarlet" },
    { chip: "Interview", tone: "bg-line-cobalt/15 text-cobalt-ink", edge: "border-l-border" },
    { chip: "Viewed", tone: "bg-muted text-muted-foreground", edge: "border-l-border" },
  ];
  return (
    <div className="flex w-full flex-col gap-2">
      {rows.map((row) => (
        <Panel key={row.chip} className={cn("flex-row items-center gap-3 border-l-4", row.edge)}>
          <Tile className="size-7 rounded-md [&_svg]:size-4">
            <User />
          </Tile>
          <span className="flex flex-1 flex-col gap-1.5">
            <Bar className="w-1/2 bg-foreground/30" />
            <Bar className="w-1/3" />
          </span>
          <Chip className={row.tone}>{row.chip}</Chip>
        </Panel>
      ))}
    </div>
  );
}

function Board() {
  return (
    <div className="grid w-full grid-cols-2 gap-2">
      {[0, 1].map((index) => (
        <Panel key={index}>
          <span className="flex items-center gap-2">
            <Tile className="size-7 rounded-full [&_svg]:size-4">
              <User />
            </Tile>
            <Bar className="w-1/2 bg-foreground/30" />
          </span>
          <Bar className="w-full" />
          <Bar className="w-2/3" />
          <span className="flex gap-1">
            <span className="h-4 w-8 rounded bg-muted" />
            <span className="h-4 w-10 rounded bg-muted" />
          </span>
          <Chip className="justify-center bg-primary text-primary-foreground">Invite</Chip>
        </Panel>
      ))}
    </div>
  );
}

function Billing() {
  return (
    <Panel className="w-full gap-3">
      <span className="flex items-center gap-2">
        <span className="h-1 w-6 rounded-full bg-line-cobalt" />
        <Bar className="w-1/3 bg-foreground/30" />
      </span>
      <span className="flex items-end gap-2">
        <span className="font-display text-3xl leading-none font-bold">3</span>
        <span className="transit-label pb-0.5 text-[0.65rem] text-muted-foreground">Credits</span>
      </span>
      <span className="flex items-center gap-2 rounded-md bg-muted px-2 py-1.5">
        <CreditCard className="size-4 text-muted-foreground" />
        <Bar className="w-2/5" />
        <Chip className="ml-auto h-5 text-cobalt-ink">Portal</Chip>
      </span>
    </Panel>
  );
}

const SKETCHES: Record<SketchName, ReactNode> = {
  signUp: <SignUp />,
  profile: <Profile />,
  search: <SearchSketch />,
  apply: <Apply />,
  status: <Status />,
  bookmark: <Bookmark />,
  publication: <Publication />,
  invitation: <Invitation />,
  plan: <Plan />,
  approval: <Approval />,
  vacancy: <Vacancy />,
  applicants: <Applicants />,
  board: <Board />,
  billing: <Billing />,
};

export function GuideSketch({ name }: { name: SketchName }) {
  return (
    <div
      aria-hidden
      className="flex min-h-48 items-center rounded-xl border border-border bg-background p-4 select-none"
    >
      {SKETCHES[name]}
    </div>
  );
}
