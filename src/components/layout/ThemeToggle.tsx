"use client";

import { useState } from "react";
import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  THEME_CHOICES,
  THEME_CHOICE_LABELS,
  applyThemeChoice,
  storedThemeChoice,
  type ThemeChoice,
} from "@/lib/theme";
import { cn } from "@/lib/utils";

const CHOICE_ICONS = {
  light: SunIcon,
  dark: MoonIcon,
  system: MonitorIcon,
} as const satisfies Record<ThemeChoice, typeof SunIcon>;

function isThemeChoice(value: string): value is ThemeChoice {
  return THEME_CHOICES.some((choice) => choice === value);
}

export function ThemeToggle({ className }: { className?: string }) {
  const [choice, setChoice] = useState<ThemeChoice>("system");

  function choose(value: string) {
    if (!isThemeChoice(value)) return;
    setChoice(value);
    applyThemeChoice(value);
  }

  return (
    <DropdownMenu
      onOpenChange={(open) => {
        if (open) setChoice(storedThemeChoice());
      }}
    >
      <DropdownMenuTrigger
        className={cn(
          "relative grid size-10 place-items-center rounded-lg border border-enamel-seam text-on-enamel transition-colors hover:bg-enamel-raised aria-expanded:bg-enamel-raised",
          className,
        )}
      >
        <SunIcon aria-hidden className="size-[18px] dark:hidden" />
        <MoonIcon aria-hidden className="hidden size-[18px] dark:block" />
        <span className="sr-only">Theme</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={10} className="w-40">
        <DropdownMenuLabel className="transit-label text-xs text-muted-foreground">Theme</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={choice} onValueChange={choose}>
          {THEME_CHOICES.map((value) => {
            const Icon = CHOICE_ICONS[value];
            return (
              <DropdownMenuRadioItem key={value} value={value} className="py-2">
                <Icon aria-hidden />
                {THEME_CHOICE_LABELS[value]}
              </DropdownMenuRadioItem>
            );
          })}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
