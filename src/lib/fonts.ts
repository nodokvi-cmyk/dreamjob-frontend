import { Barlow, Barlow_Condensed, Noto_Sans_Georgian } from "next/font/google";

const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const lari = Noto_Sans_Georgian({
  subsets: ["latin-ext"],
  axes: ["wdth"],
  preload: false,
  adjustFontFallback: false,
});

function familyParts(family: string): string[] {
  return family.split(",").map((part) => part.trim());
}

function withLari(family: string): string {
  const [primary, ...fallbacks] = familyParts(family);
  const [lariFamily] = familyParts(lari.style.fontFamily);
  return [primary, lariFamily, ...fallbacks, "sans-serif"].join(", ");
}

export const fontVariables = `${barlow.variable} ${barlowCondensed.variable}`;

export const fontStacks = {
  "--font-stack-sans": withLari(barlow.style.fontFamily),
  "--font-stack-display": withLari(barlowCondensed.style.fontFamily),
};
