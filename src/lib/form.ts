export function readText(data: FormData, name: string): string {
  const value = data.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export function optional(value: string): string | undefined {
  return value === "" ? undefined : value;
}

export function splitList(value: string): string[] {
  const items = value
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item !== "");
  return Array.from(new Set(items));
}

function localDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function todayLocal(): string {
  return localDate(new Date());
}

export const MAX_AGE_YEARS = 100;

export function oldestBirthDate(): string {
  const now = new Date();
  return localDate(new Date(now.getFullYear() - MAX_AGE_YEARS, now.getMonth(), now.getDate()));
}

export const BIRTH_DATE_TOO_OLD = `Pick a birth date within the last ${MAX_AGE_YEARS} years.`;

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export const PHONE_PATTERN = String.raw`(?=(?:\D*\d){6})\+?[\d\s\(\)\-]{6,20}`;

export const PHONE_HINT = "At least 6 digits. Digits, spaces, + ( ) and - only.";
