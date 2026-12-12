"use client";

import { ArrowRightIcon, MapPinIcon, SearchIcon } from "lucide-react";
import Form from "next/form";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { routes } from "@/lib/routes";
import { LOCATION_MAX, QUERY_MAX, text, vacanciesHref } from "@/lib/vacancyQuery";

function field(data: FormData, name: string, max: number): string | undefined {
  const value = data.get(name);
  return typeof value === "string" ? text(value, max) : undefined;
}

export function HomeSearch() {
  const router = useRouter();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    router.push(
      vacanciesHref({ q: field(data, "q", QUERY_MAX), location: field(data, "location", LOCATION_MAX) }),
    );
  }

  return (
    <Form
      action={routes.vacancies}
      role="search"
      onSubmit={submit}
      className="flex w-full max-w-2xl flex-col gap-2 rounded-xl border-2 border-foreground bg-card p-2 has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/40 shadow-[0_18px_40px_-24px_rgb(11_18_48/0.45)] sm:flex-row sm:items-center sm:gap-0"
    >
      <label className="flex flex-1 items-center gap-3 px-3">
        <SearchIcon aria-hidden className="size-5 shrink-0 text-muted-foreground" />
        <span className="sr-only">Job title or keyword</span>
        <input
          name="q"
          type="search"
          maxLength={QUERY_MAX}
          placeholder="Job title or keyword"
          className="h-12 w-full min-w-0 bg-transparent text-[1.05rem] outline-none placeholder:text-muted-foreground"
        />
      </label>
      <span aria-hidden className="hidden h-8 w-px bg-border sm:block" />
      <label className="flex items-center gap-3 border-t border-border px-3 sm:w-52 sm:border-t-0">
        <MapPinIcon aria-hidden className="size-5 shrink-0 text-muted-foreground" />
        <span className="sr-only">City</span>
        <input
          name="location"
          maxLength={LOCATION_MAX}
          placeholder="City"
          className="h-12 w-full min-w-0 bg-transparent text-[1.05rem] outline-none placeholder:text-muted-foreground"
        />
      </label>
      <Button type="submit" size="lg" className="sm:ml-1">
        Search
        <ArrowRightIcon aria-hidden />
      </Button>
    </Form>
  );
}
