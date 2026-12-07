import type { ReactNode } from "react";
import {
  ArrowRightIcon,
  BellIcon,
  BriefcaseBusinessIcon,
  CheckIcon,
  CreditCardIcon,
  FileTextIcon,
  BookmarkIcon,
  MailIcon,
  MapPinIcon,
  SearchIcon,
  SendIcon,
} from "lucide-react";
import { ApplicationStatusBadge } from "@/components/applications/ApplicationStatusBadge";
import { InvitationLabel } from "@/components/board/BoardCard";
import { Stars } from "@/components/companies/Stars";
import { StatusBadge } from "@/components/dashboard/VacancyStatus";
import { DefaultPicture } from "@/components/profile/DefaultPicture";
import { TONE_DOT } from "@/components/vacancies/DeadlineStop";
import { Salary } from "@/components/vacancies/Salary";
import type { GuideSketch as SketchName } from "@/lib/guide";
import { cn } from "@/lib/utils";
import type { DeadlineTone } from "@/lib/vacancy";

function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-3 rounded-xl border border-border bg-card p-4 text-left", className)}>
      {children}
    </div>
  );
}

function Pill({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg px-3 font-display text-[0.8rem] font-semibold tracking-[0.06em] uppercase [&_svg]:size-3.5",
        className,
      )}
    >
      {children}
    </span>
  );
}

const primary = "bg-primary text-primary-foreground";
const outline = "border border-foreground/25 text-foreground";

function Field({ label, value, className }: { label: string; value?: ReactNode; className?: string }) {
  return (
    <span className={cn("flex flex-col gap-1", className)}>
      <span className="transit-label text-[0.7rem] text-muted-foreground">{label}</span>
      <span className="flex min-h-9 items-center rounded-md border border-input bg-background px-2.5 text-sm text-foreground">
        {value}
      </span>
    </span>
  );
}

function Deadline({ tone, label }: { tone: DeadlineTone; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
      <span className={cn("size-2 shrink-0 rounded-full", TONE_DOT[tone])} />
      <span className={cn(tone === "soon" && "font-medium text-foreground")}>{label}</span>
    </span>
  );
}

interface SampleVacancy {
  title: string;
  company: string;
  city: string;
  type: string;
  tone: DeadlineTone;
  deadline: string;
  salaryMin: number | null;
  salaryMax: number | null;
  currency: "GEL" | "USD" | "EUR";
  rating: number | null;
}

const VACANCIES: SampleVacancy[] = [
  {
    title: "Frontend developer",
    company: "Nekresi Labs",
    city: "Tbilisi",
    type: "Full-time · Hybrid",
    tone: "open",
    deadline: "Closes in 18 days",
    salaryMin: 3000,
    salaryMax: 4500,
    currency: "GEL",
    rating: 4.5,
  },
  {
    title: "Hotel receptionist",
    company: "Bayview Batumi",
    city: "Batumi",
    type: "Full-time · On-site",
    tone: "soon",
    deadline: "Closes in 2 days",
    salaryMin: 1200,
    salaryMax: null,
    currency: "GEL",
    rating: 4,
  },
  {
    title: "Accountant",
    company: "Rioni Accounting",
    city: "Kutaisi",
    type: "Part-time · Remote",
    tone: "open",
    deadline: "Closes in 25 days",
    salaryMin: null,
    salaryMax: null,
    currency: "USD",
    rating: null,
  },
];

function VacancyRow({ vacancy, bookmarked = false }: { vacancy: SampleVacancy; bookmarked?: boolean }) {
  return (
    <Panel className="flex-row gap-3 p-3">
      <DefaultPicture kind="company" className="size-10 rounded-lg" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="font-display text-[1.05rem] leading-tight font-semibold">{vacancy.title}</span>
        <span className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
          <span className="font-medium text-foreground">{vacancy.company}</span>
          <Stars rating={vacancy.rating} size="sm" />
        </span>
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <MapPinIcon className="size-3.5" />
            {vacancy.city}
          </span>
          <span className="inline-flex items-center gap-1">
            <BriefcaseBusinessIcon className="size-3.5" />
            {vacancy.type}
          </span>
        </span>
        <Deadline tone={vacancy.tone} label={vacancy.deadline} />
      </div>
      <div className="flex flex-col items-end justify-between gap-2">
        <Salary range={vacancy} className="text-sm whitespace-nowrap text-foreground" />
        {bookmarked ? <BookmarkIcon className="size-4 fill-line-scarlet text-line-scarlet" /> : null}
      </div>
    </Panel>
  );
}

function SignUp() {
  return (
    <Panel className="mx-auto w-full max-w-72">
      <span className="font-display text-lg leading-none font-bold uppercase">Check your email</span>
      <span className="text-xs text-muted-foreground">We sent a 6-digit code to nino.kapanadze@example.com</span>
      <span className="flex gap-1.5">
        {["4", "8", "1", "5", "", ""].map((digit, index) => (
          <span
            key={index}
            className={cn(
              "grid h-10 flex-1 place-items-center rounded-md border bg-background font-display text-lg font-bold",
              index === 4 ? "border-ring ring-2 ring-ring/30" : "border-input",
            )}
          >
            {digit}
          </span>
        ))}
      </span>
      <Pill className={primary}>Verify email</Pill>
    </Panel>
  );
}

function Profile() {
  return (
    <Panel className="w-full">
      <span className="flex items-center gap-3">
        <DefaultPicture kind="user" className="size-12 rounded-lg" />
        <span className="flex flex-col">
          <span className="font-display text-lg leading-tight font-bold">Nino Kapanadze</span>
          <span className="text-xs text-muted-foreground">Tbilisi · +995 555 00 00 00</span>
        </span>
      </span>
      <span className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2 text-sm">
        <FileTextIcon className="size-4 text-line-scarlet" />
        <span className="flex-1 truncate">nino-kapanadze-cv.pdf</span>
        <span className="transit-label text-[0.7rem] text-success-ink">Uploaded</span>
      </span>
      {[
        { label: "Public profile", on: true },
        { label: "Show email", on: false },
      ].map((row) => (
        <span key={row.label} className="flex items-center justify-between text-sm">
          {row.label}
          <span
            className={cn(
              "flex h-5 w-9 items-center rounded-full p-0.5",
              row.on ? "justify-end bg-line-green" : "justify-start bg-foreground/20",
            )}
          >
            <span
              className={cn(
                "size-4 rounded-full border-2 bg-card",
                row.on ? "border-white" : "border-foreground/40",
              )}
            />
          </span>
        </span>
      ))}
    </Panel>
  );
}

function Search() {
  return (
    <div className="flex w-full flex-col gap-2.5">
      <span className="flex h-10 items-center gap-2 rounded-lg border-2 border-foreground bg-card px-3 text-sm">
        <SearchIcon className="size-4 text-muted-foreground" />
        <span className="flex-1">developer</span>
        <span className="h-5 w-px bg-border" />
        <MapPinIcon className="size-4 text-muted-foreground" />
        <span>Tbilisi</span>
      </span>
      <span className="flex flex-wrap gap-1.5">
        {["Hybrid", "Full-time", "From 2,000 GEL"].map((chip) => (
          <span
            key={chip}
            className="inline-flex h-6 items-center rounded-full border border-line-cobalt/40 bg-line-cobalt/10 px-2.5 text-xs font-medium text-cobalt-ink"
          >
            {chip}
          </span>
        ))}
      </span>
      <VacancyRow vacancy={VACANCIES[0]} />
    </div>
  );
}

function Apply() {
  return (
    <Panel className="w-full">
      <span className="flex items-baseline justify-between gap-2">
        <span className="font-display text-lg leading-none font-bold uppercase">Apply</span>
        <span className="text-xs text-muted-foreground">Frontend developer</span>
      </span>
      <span className="rounded-md border border-input bg-background p-2.5 text-sm leading-snug">
        Hello, I have three years of React experience and would love to join your team.
      </span>
      <span className="text-right text-[0.7rem] text-muted-foreground">15 words</span>
      <span className="flex flex-col gap-1.5 text-sm">
        <span className="flex items-center gap-2">
          <span className="grid size-4 place-items-center rounded-full border-[5px] border-primary" />
          Send my profile CV
        </span>
        <span className="flex items-center gap-2 text-muted-foreground">
          <FileTextIcon className="size-4" />
          cover-letter.pdf
        </span>
      </span>
      <Pill className={cn(primary, "self-end")}>
        <SendIcon />
        Send application
      </Pill>
    </Panel>
  );
}

function Status() {
  const rows = [
    { title: "Frontend developer", company: "Nekresi Labs", status: "interview" as const },
    { title: "Hotel receptionist", company: "Bayview Batumi", status: "viewed" as const },
    { title: "Accountant", company: "Rioni Accounting", status: "submitted" as const },
  ];
  return (
    <div className="flex w-full flex-col gap-2">
      <span className="flex items-center justify-end gap-2">
        <span className="text-xs text-muted-foreground">Status changed</span>
        <span className="relative">
          <BellIcon className="size-5" />
          <span className="absolute -top-1.5 -right-1.5 grid size-4 place-items-center rounded-full bg-line-scarlet text-[0.6rem] font-bold text-white">
            1
          </span>
        </span>
      </span>
      {rows.map((row) => (
        <Panel key={row.title} className="flex-row flex-wrap items-center gap-3 p-3">
          <DefaultPicture kind="company" className="size-9 rounded-lg" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate font-display text-[0.95rem] leading-tight font-semibold">{row.title}</span>
            <span className="text-xs text-muted-foreground">{row.company}</span>
          </span>
          <ApplicationStatusBadge status={row.status} />
        </Panel>
      ))}
    </div>
  );
}

function Bookmark() {
  return (
    <div className="flex w-full flex-col gap-2">
      <VacancyRow vacancy={VACANCIES[1]} bookmarked />
      <VacancyRow vacancy={VACANCIES[2]} bookmarked />
    </div>
  );
}

function Publication() {
  return (
    <Panel className="w-full">
      <span className="flex items-start justify-between gap-2">
        <span className="flex flex-col">
          <span className="font-display text-lg leading-tight font-bold">Junior graphic designer</span>
          <span className="text-xs text-muted-foreground">Design · 1 to 2 years · Tbilisi, Remote</span>
        </span>
        <StatusBadge status="published" />
      </span>
      <span className="text-sm leading-snug text-muted-foreground">
        I make logos, social media posts and print layouts, and I am looking for a full-time team.
      </span>
      <span className="flex flex-wrap gap-1.5">
        {["Figma", "Illustrator", "Branding", "Photoshop"].map((skill) => (
          <span key={skill} className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium">
            {skill}
          </span>
        ))}
      </span>
      <span className="flex items-center justify-between border-t border-border pt-2.5">
        <Salary range={{ salaryMin: 1500, salaryMax: 2200, currency: "GEL" }} className="text-base" />
        <span className="text-xs text-muted-foreground">Visible until 12 Feb</span>
      </span>
    </Panel>
  );
}

function Invitation() {
  return (
    <Panel className="w-full">
      <span className="flex items-center gap-3">
        <DefaultPicture kind="company" className="size-10 rounded-lg" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="font-display text-[1.05rem] leading-tight font-semibold">Brand designer</span>
          <span className="text-xs text-muted-foreground">Ateni Studio invited you</span>
        </span>
        <InvitationLabel state="invited" />
      </span>
      <span className="rounded-lg bg-muted p-2.5 text-sm leading-snug">
        We liked your portfolio. Would you like to apply for this role?
      </span>
      <Deadline tone="open" label="Closes in 20 days" />
      <span className="flex justify-end gap-2">
        <Pill className={outline}>Decline</Pill>
        <Pill className={primary}>
          <CheckIcon />
          Accept
        </Pill>
      </span>
    </Panel>
  );
}

function Plan() {
  const plans = [
    { name: "Pay as you publish", detail: "Pay per vacancy", ink: "bg-line-green", active: false },
    { name: "Plus", detail: "Includes credits", ink: "bg-line-cobalt", active: true },
    { name: "Elite", detail: "More credits", ink: "bg-line-amber", active: false },
  ];
  return (
    <div className="grid w-full grid-cols-3 gap-2">
      {plans.map((plan) => (
        <Panel
          key={plan.name}
          className={cn("gap-2 p-3", plan.active && "border-line-cobalt ring-2 ring-line-cobalt/25")}
        >
          <span className={cn("h-1 w-8 rounded-full", plan.ink)} />
          <span className="font-display text-[0.95rem] leading-tight font-bold uppercase">{plan.name}</span>
          <span className="text-xs leading-snug text-muted-foreground">{plan.detail}</span>
          {plan.active ? <Pill className={cn(primary, "mt-auto h-7 px-2 text-[0.7rem]")}>Choose</Pill> : null}
        </Panel>
      ))}
    </div>
  );
}

function Approval() {
  const stops = [
    { label: "Profile", state: "done" },
    { label: "Plan", state: "done" },
    { label: "Review", state: "here" },
    { label: "Approved", state: "todo" },
  ];
  return (
    <Panel className="w-full gap-4">
      <span className="flex items-center gap-3">
        <DefaultPicture kind="company" className="size-10 rounded-lg" />
        <span className="flex flex-col">
          <span className="font-display text-lg leading-tight font-bold">Nekresi Labs</span>
          <span className="text-xs text-line-amber">Awaiting admin approval</span>
        </span>
      </span>
      <ol className="grid grid-cols-4">
        {stops.map((stop, index) => (
          <li key={stop.label} className="relative flex flex-col items-center gap-1.5">
            {index > 0 ? (
              <span
                className={cn(
                  "absolute top-1.5 right-1/2 h-1 w-full -translate-y-1/2",
                  stop.state === "todo" ? "bg-foreground/15" : "bg-line-scarlet",
                )}
              />
            ) : null}
            <span
              className={cn(
                "relative size-3 rounded-full border-[3px] bg-card",
                stop.state === "done" && "border-line-scarlet",
                stop.state === "here" && "border-line-amber",
                stop.state === "todo" && "border-foreground/25",
              )}
            />
            <span className="transit-label text-[0.65rem] text-muted-foreground">{stop.label}</span>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

function Vacancy() {
  return (
    <Panel className="w-full">
      <span className="flex items-center justify-between gap-2">
        <span className="font-display text-lg leading-none font-bold uppercase">New vacancy</span>
        <StatusBadge status="notSubmitted" />
      </span>
      <Field label="Title" value="Sales manager" />
      <span className="grid grid-cols-2 gap-2">
        <Field label="City" value="Tbilisi" />
        <Field label="Salary" value={<Salary range={{ salaryMin: 2000, salaryMax: 3000, currency: "GEL" }} className="text-sm" />} />
      </span>
      <span className="flex justify-end gap-2">
        <Pill className={outline}>Save draft</Pill>
        <Pill className={primary}>
          Submit
          <ArrowRightIcon />
        </Pill>
      </span>
    </Panel>
  );
}

function Applicants() {
  const rows = [
    { name: "Giorgi Beridze", age: 27, status: "submitted" as const, fresh: true },
    { name: "Ana Lomidze", age: 31, status: "interview" as const, fresh: false },
    { name: "Luka Gelashvili", age: 24, status: "viewed" as const, fresh: false },
  ];
  return (
    <div className="flex w-full flex-col gap-2">
      {rows.map((row) => (
        <Panel
          key={row.name}
          className={cn("flex-row flex-wrap items-center gap-3 border-l-4 p-3", row.fresh ? "border-l-line-scarlet" : "border-l-border")}
        >
          <DefaultPicture kind="user" className="size-9 rounded-md" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="flex items-center gap-2">
              <span className="truncate font-semibold">{row.name}</span>
              {row.fresh ? (
                <span className="transit-label rounded-sm bg-line-scarlet px-1.5 text-[0.65rem] text-white">New</span>
              ) : null}
            </span>
            <span className="flex items-center gap-2 text-xs text-muted-foreground">
              {row.age}
              <FileTextIcon className="size-3.5" />
              CV
            </span>
          </span>
          <ApplicationStatusBadge status={row.status} />
        </Panel>
      ))}
    </div>
  );
}

function Board() {
  return (
    <Panel className="w-full">
      <span className="flex items-center gap-2.5">
        <DefaultPicture kind="user" className="size-9 rounded-full" />
        <span className="flex flex-col">
          <span className="font-semibold leading-tight">Mariam Tsiklauri</span>
          <span className="text-xs text-muted-foreground">Marketing · 3 to 5 years</span>
        </span>
        
      </span>
      <span className="font-display text-lg leading-tight font-bold">Digital marketing specialist</span>
      <span className="flex flex-wrap gap-1.5">
        {["SEO", "Google Ads", "Content"].map((skill) => (
          <span key={skill} className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium">
            {skill}
          </span>
        ))}
      </span>
      <span className="flex items-center justify-between border-t border-border pt-2.5">
        <Salary range={{ salaryMin: 2500, salaryMax: null, currency: "GEL" }} className="text-base" />
        <Pill className={primary}>
          <MailIcon />
          Invite
        </Pill>
      </span>
    </Panel>
  );
}

function Billing() {
  return (
    <Panel className="w-full">
      <span className="flex items-center justify-between">
        <span className="flex items-center gap-2">
          <span className="h-1 w-8 rounded-full bg-line-cobalt" />
          <span className="font-display text-lg leading-none font-bold uppercase">Plus</span>
        </span>
        <span className="text-xs text-muted-foreground">Renews on 1 March</span>
      </span>
      <span className="flex items-end gap-2">
        <span className="font-display text-4xl leading-none font-bold tabular">5</span>
        <span className="transit-label pb-1 text-[0.7rem] text-muted-foreground">Credits left</span>
      </span>
      <span className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2 text-sm">
        <CreditCardIcon className="size-4 text-muted-foreground" />
        Cards and invoices
        <Pill className={cn(outline, "ml-auto h-7")}>Billing portal</Pill>
      </span>
    </Panel>
  );
}

const SKETCHES: Record<SketchName, ReactNode> = {
  signUp: <SignUp />,
  profile: <Profile />,
  search: <Search />,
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
      inert
      className="relative flex min-h-56 items-center rounded-2xl border border-border bg-background p-4 pt-8 select-none"
    >
      <span className="transit-label absolute top-2.5 left-4 text-[0.65rem] text-muted-foreground">Example</span>
      {SKETCHES[name]}
    </div>
  );
}
