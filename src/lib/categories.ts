export const CATEGORIES = [
  "Administration & Office",
  "Agriculture & Environment",
  "Architecture & Engineering",
  "Arts & Culture",
  "Automotive",
  "Banking & Insurance",
  "Beauty & Wellness",
  "Construction",
  "Customer Service",
  "Design & Creative",
  "Education & Training",
  "Energy & Mining",
  "Entertainment & Events",
  "Finance & Accounting",
  "Government",
  "Healthcare & Medicine",
  "Home & Family Care",
  "Hospitality & Tourism",
  "Human Resources",
  "Information Technology",
  "Languages & Translation",
  "Legal",
  "Logistics & Transport",
  "Manufacturing & Production",
  "Marketing & Advertising",
  "Media & Communications",
  "Nonprofit & Social Work",
  "Real Estate",
  "Retail",
  "Sales",
  "Science & Research",
  "Security",
  "Services & Maintenance",
  "Sports & Fitness",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_SLUGS = {
  "Administration & Office": "administration-office",
  "Agriculture & Environment": "agriculture-environment",
  "Architecture & Engineering": "architecture-engineering",
  "Arts & Culture": "arts-culture",
  Automotive: "automotive",
  "Banking & Insurance": "banking-insurance",
  "Beauty & Wellness": "beauty-wellness",
  Construction: "construction",
  "Customer Service": "customer-service",
  "Design & Creative": "design-creative",
  "Education & Training": "education-training",
  "Energy & Mining": "energy-mining",
  "Entertainment & Events": "entertainment-events",
  "Finance & Accounting": "finance-accounting",
  Government: "government",
  "Healthcare & Medicine": "healthcare-medicine",
  "Home & Family Care": "home-family-care",
  "Hospitality & Tourism": "hospitality-tourism",
  "Human Resources": "human-resources",
  "Information Technology": "information-technology",
  "Languages & Translation": "languages-translation",
  Legal: "legal",
  "Logistics & Transport": "logistics-transport",
  "Manufacturing & Production": "manufacturing-production",
  "Marketing & Advertising": "marketing-advertising",
  "Media & Communications": "media-communications",
  "Nonprofit & Social Work": "nonprofit-social-work",
  "Real Estate": "real-estate",
  Retail: "retail",
  Sales: "sales",
  "Science & Research": "science-research",
  Security: "security",
  "Services & Maintenance": "services-maintenance",
  "Sports & Fitness": "sports-fitness",
} as const satisfies Record<Category, string>;

export function matchCategory(value: string): Category | undefined {
  const wanted = value.trim().toLowerCase();
  if (!wanted) return undefined;
  return CATEGORIES.find((category) => category.toLowerCase() === wanted);
}

export function categoryPhoto(category: Category): string {
  return `/categories/${CATEGORY_SLUGS[category]}.webp`;
}

export function vacancyCountText(count: number): string {
  return count === 1 ? "1 vacancy" : `${count.toLocaleString("en-US")} vacancies`;
}
