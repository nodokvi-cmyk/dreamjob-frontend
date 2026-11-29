import type { MetadataRoute } from "next";
import { routes, companyHref, vacancyHref } from "@/lib/routes";
import { guideHref } from "@/lib/guide";
import { SITE_URL } from "@/lib/site";
import { listPublicCompanies } from "@/services/publicCompanies.service";
import { listVacancies } from "@/services/publicVacancies.service";
import type { Paginated } from "@/types";

const VACANCY_TAKE = 30;
const MAX_PAGES = 40;

type Entry = MetadataRoute.Sitemap[number];

function entry(path: string, lastModified?: string): Entry {
  return { url: new URL(path, SITE_URL).toString(), ...(lastModified ? { lastModified } : {}) };
}

async function everyPage<T>(load: (page: number) => Promise<Paginated<T>>): Promise<T[]> {
  const first = await load(1);
  const pages = Math.min(MAX_PAGES, Math.ceil(first.total / Math.max(1, first.take)));
  const rest = await Promise.all(Array.from({ length: Math.max(0, pages - 1) }, (_, index) => load(index + 2)));
  return [first, ...rest].flatMap((result) => result.items);
}

async function vacancyEntries(): Promise<Entry[]> {
  try {
    const items = await everyPage((page) => listVacancies({ page }, VACANCY_TAKE));
    return items.map((vacancy) => entry(vacancyHref(vacancy.id), vacancy.firstPublishedAt ?? vacancy.createdAt));
  } catch {
    return [];
  }
}

async function companyEntries(): Promise<Entry[]> {
  try {
    const items = await everyPage((page) => listPublicCompanies({ page }));
    return items.map((company) => entry(companyHref(company.id)));
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [vacancies, companies] = await Promise.all([vacancyEntries(), companyEntries()]);
  return [
    entry(routes.home),
    entry(routes.vacancies),
    entry(routes.companies),
    entry(guideHref("jobSeekers")),
    entry(guideHref("companies")),
    ...vacancies,
    ...companies,
  ];
}
