import {
  ArrowRightIcon,
  BriefcaseBusinessIcon,
  CodeIcon,
  GraduationCapIcon,
  HardHatIcon,
  LandmarkIcon,
  PaletteIcon,
  ScaleIcon,
  StethoscopeIcon,
  TruckIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import type { ReactNode } from "react";
import { categoryPhoto, matchCategory, vacancyCountText, type Category } from "@/lib/categories";
import { routes } from "@/lib/routes";
import { vacanciesHref } from "@/lib/vacancyQuery";
import { listTopCategories } from "@/services/publicVacancies.service";
import type { CategoryCount } from "@/types";

const SKELETON_CARDS = 8;

const FIELD_ICONS = [
  BriefcaseBusinessIcon,
  StethoscopeIcon,
  CodeIcon,
  ScaleIcon,
  TruckIcon,
  PaletteIcon,
  HardHatIcon,
  GraduationCapIcon,
  LandmarkIcon,
];

const tile = "relative block aspect-[4/3] overflow-hidden rounded-xl";

export interface TopCategory {
  category: Category;
  count: number;
}

function known(items: CategoryCount[]): TopCategory[] {
  return items.flatMap((item) => {
    const category = matchCategory(item.category);
    return category ? [{ category, count: item.count }] : [];
  });
}

async function loadTopCategories(): Promise<TopCategory[] | null> {
  try {
    return known(await listTopCategories());
  } catch {
    return null;
  }
}

function CategoriesSection({ children }: { children: ReactNode }) {
  return (
    <section aria-labelledby="categories-title" className="border-b border-border">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col gap-4">
          <h2 id="categories-title" className="font-display text-3xl font-bold tracking-[-0.01em] uppercase sm:text-4xl">
            Browse by category
          </h2>
          <p className="max-w-[48ch] text-lg leading-relaxed text-muted-foreground">
            The fields with the most open vacancies right now.
          </p>
        </div>
        {children}
      </div>
    </section>
  );
}

const grid = "grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4";

export function TopCategoriesSkeleton() {
  return (
    <CategoriesSection>
      <ul aria-hidden className={grid}>
        {Array.from({ length: SKELETON_CARDS }, (_, index) => (
          <li key={index} className={`${tile} animate-pulse bg-muted`} />
        ))}
      </ul>
    </CategoriesSection>
  );
}

function CategoryCard({ category, count }: TopCategory) {
  return (
    <Link
      href={vacanciesHref({ category })}
      className={`${tile} group bg-enamel focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none`}
    >
      <Image
        src={categoryPhoto(category)}
        alt=""
        fill
        sizes="(min-width: 1280px) 300px, (min-width: 768px) 25vw, 50vw"
        className="object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
      <span className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-3 sm:p-4">
        <span className="font-display text-lg leading-tight font-bold tracking-[-0.01em] text-white uppercase sm:text-xl">
          {category}
        </span>
        <span className="transit-label text-[0.8rem] text-white/85">{vacancyCountText(count)}</span>
      </span>
    </Link>
  );
}

function BrowseCard() {
  return (
    <Link
      href={routes.vacancies}
      className={`${tile} group flex flex-col border border-border bg-card p-3 text-foreground transition-colors hover:border-foreground/30 focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none sm:p-4 dark:border-enamel-seam dark:bg-enamel dark:text-on-enamel`}
    >
      <span className="flex flex-1 items-center justify-center">
        <span aria-hidden className="grid grid-cols-3 gap-x-2.5 gap-y-0.5 text-muted-foreground/60 sm:gap-3.5 dark:text-on-enamel-muted/55">
          {FIELD_ICONS.map((Icon, index) => (
            <Icon key={index} strokeWidth={1.5} className="size-4 min-[400px]:size-5 sm:size-8" />
          ))}
        </span>
      </span>
      <span className="flex items-end justify-between gap-2">
        <span className="font-display text-lg leading-tight font-bold tracking-[-0.01em] uppercase sm:text-xl">
          Browse all vacancies
        </span>
        <ArrowRightIcon aria-hidden className="size-6 shrink-0 transition-transform group-hover:translate-x-1" />
      </span>
    </Link>
  );
}

export async function TopCategories() {
  await connection();
  const items = await loadTopCategories();
  if (items === null) return null;
  return <TopCategoriesView items={items} />;
}

export function TopCategoriesView({ items }: { items: TopCategory[] }) {
  return (
    <CategoriesSection>
      <ul className={grid}>
        {items.map((item) => (
          <li key={item.category}>
            <CategoryCard {...item} />
          </li>
        ))}
        <li>
          <BrowseCard />
        </li>
      </ul>
    </CategoriesSection>
  );
}
