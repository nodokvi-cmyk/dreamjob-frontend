import { companySignUpHref } from "@/lib/account";
import { MAX_PDF_LABEL } from "@/lib/files";
import { routes } from "@/lib/routes";
import { first } from "@/lib/vacancyQuery";

export const GUIDE_AUDIENCES = ["jobSeekers", "companies"] as const;

export type GuideAudience = (typeof GUIDE_AUDIENCES)[number];

export const GUIDE_AUDIENCE_LABELS: Record<GuideAudience, string> = {
  jobSeekers: "Job seekers",
  companies: "Companies",
};

export type GuideSketch =
  | "signUp"
  | "profile"
  | "search"
  | "apply"
  | "status"
  | "bookmark"
  | "publication"
  | "invitation"
  | "plan"
  | "approval"
  | "vacancy"
  | "applicants"
  | "board"
  | "billing";

export interface GuideStep {
  title: string;
  body: string;
  link: { href: string; label: string };
  sketch: GuideSketch;
}

export const GUIDE_STEPS: Record<GuideAudience, readonly GuideStep[]> = {
  jobSeekers: [
    {
      title: "Create your account",
      body: "Sign up with your email or with Google. An email sign-up is confirmed with a code we send you.",
      link: { href: routes.signUp, label: "Create an account" },
      sketch: "signUp",
    },
    {
      title: "Fill in your profile",
      body: `Add your name, phone, city and a photo, and upload your CV as a PDF up to ${MAX_PDF_LABEL}. In Privacy you choose whether your profile, email and phone are public.`,
      link: { href: routes.profile, label: "Open your profile" },
      sketch: "profile",
    },
    {
      title: "Search vacancies",
      body: "Search by title, then narrow the list by city, category, work mode, contract and minimum pay. Every vacancy is checked by our team before it goes live.",
      link: { href: routes.vacancies, label: "Browse vacancies" },
      sketch: "search",
    },
    {
      title: "Apply",
      body: "Open a vacancy and write a short message. Send your profile CV or a new PDF, and add a cover letter if you like.",
      link: { href: routes.vacancies, label: "Find a vacancy" },
      sketch: "apply",
    },
    {
      title: "Follow your applications",
      body: "My applications shows where each one stands: submitted, viewed, interview, accepted or rejected. The bell tells you when a company changes the status.",
      link: { href: routes.myApplications, label: "My applications" },
      sketch: "status",
    },
    {
      title: "Save vacancies for later",
      body: "Tap the bookmark icon on any vacancy to keep it in Bookmarks, even after it closes.",
      link: { href: routes.bookmarks, label: "Your bookmarks" },
      sketch: "bookmark",
    },
    {
      title: "Let companies find you",
      body: "Post a publication: the work you want, your skills, experience and expected pay. After our review, approved companies see it on their board. You can keep up to 3 active.",
      link: { href: routes.publications, label: "Your publications" },
      sketch: "publication",
    },
    {
      title: "Answer invitations",
      body: "A company can invite you to one of its vacancies. Accept to apply to it, or decline. Either way the company is told.",
      link: { href: routes.invitations, label: "Your invitations" },
      sketch: "invitation",
    },
  ],
  companies: [
    {
      title: "Create a company account",
      body: "Sign up as a company with your email or with Google. An email sign-up is confirmed with a code we send you.",
      link: { href: companySignUpHref, label: "Create a company account" },
      sketch: "signUp",
    },
    {
      title: "Complete your profile and pick a plan",
      body: "Add the company name, a description and a logo. Then choose a plan: pay for each vacancy as you publish it, or take a paid plan with credits.",
      link: { href: routes.billing, label: "See the plans" },
      sketch: "plan",
    },
    {
      title: "Wait for approval",
      body: "Our team checks every company before it can post. The bell tells you when your company is approved.",
      link: { href: routes.dashboard, label: "Open your dashboard" },
      sketch: "approval",
    },
    {
      title: "Post a vacancy",
      body: "Write the vacancy as a draft, then submit it. Submitting uses a credit or a payment. After our review it goes live until its deadline, at most 60 days away.",
      link: { href: routes.newVacancy, label: "Create a vacancy" },
      sketch: "vacancy",
    },
    {
      title: "Review applicants",
      body: "Open the applicant list of a vacancy to read each message, CV and cover letter. Set a status, and the job seeker is told.",
      link: { href: routes.dashboard, label: "Your vacancies" },
      sketch: "applicants",
    },
    {
      title: "Find job seekers",
      body: "The Job seekers board lists approved publications. Filter by category, city and pay, then invite someone to one of your live vacancies.",
      link: { href: routes.board, label: "Open the board" },
      sketch: "board",
    },
    {
      title: "Manage billing",
      body: "Billing shows your plan and credits. Saved cards and invoices are in the billing portal.",
      link: { href: routes.billing, label: "Open billing" },
      sketch: "billing",
    },
  ],
};

export function parseGuideAudience(params: Record<string, string | string[] | undefined>): GuideAudience {
  return first(params.for) === "companies" ? "companies" : "jobSeekers";
}

export function parseGuideStep(params: Record<string, string | string[] | undefined>, audience: GuideAudience): number {
  const value = first(params.step);
  if (!/^[1-9]\d{0,2}$/.test(value)) return 1;
  return Math.min(Number(value), GUIDE_STEPS[audience].length);
}

export function guideHref(audience: GuideAudience, step = 1): string {
  const params = new URLSearchParams();
  if (audience === "companies") params.set("for", "companies");
  if (step > 1) params.set("step", String(step));
  const query = params.toString();
  return query ? `${routes.guide}?${query}` : routes.guide;
}
