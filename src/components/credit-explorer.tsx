"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { formatFaDigits, formatFaNumber } from "@/lib/format";
import { googleTitleUrl, imdbTitleUrl } from "@/lib/people";

export interface CreditSiteMatch {
  href: string;
  titleFa: string;
}

export interface CreditRow {
  title: string;
  year: number;
  kind: "movie" | "series";
  site: CreditSiteMatch[];
}

type CreditFilter = "all" | "site" | "movie" | "series";

const filters: { value: CreditFilter; label: string }[] = [
  { value: "all", label: "همه" },
  { value: "site", label: "در سایت ما" },
  { value: "movie", label: "فیلم" },
  { value: "series", label: "سریال" },
];

const kindLabels: Record<CreditRow["kind"], string> = {
  movie: "فیلم",
  series: "سریال",
};

function searchKey(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

function matches(credit: CreditRow, query: string): boolean {
  if (!query) {
    return true;
  }

  return (
    searchKey(credit.title).includes(query) ||
    credit.site.some((match) => searchKey(match.titleFa).includes(query))
  );
}

export function CreditExplorer({ credits }: { credits: CreditRow[] }) {
  const [filter, setFilter] = useState<CreditFilter>("all");
  const [query, setQuery] = useState("");
  const normalized = searchKey(query);

  const counts = useMemo(
    () => ({
      all: credits.length,
      site: credits.filter((credit) => credit.site.length > 0).length,
      movie: credits.filter((credit) => credit.kind === "movie").length,
      series: credits.filter((credit) => credit.kind === "series").length,
    }),
    [credits],
  );

  const visible = useMemo(
    () =>
      credits.filter((credit) => {
        if (filter === "site" && credit.site.length === 0) {
          return false;
        }

        if ((filter === "movie" || filter === "series") && credit.kind !== filter) {
          return false;
        }

        return matches(credit, normalized);
      }),
    [credits, filter, normalized],
  );

  return (
    <div className="credit-explorer">
      <div className="credit-toolbar">
        <div className="filter-group" role="group" aria-label="فیلتر کارنامه">
          {filters.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`filter-chip${filter === option.value ? " is-active" : ""}`}
              onClick={() => setFilter(option.value)}
              aria-pressed={filter === option.value}
            >
              {option.label}
              <span className="filter-chip__count">{formatFaNumber(counts[option.value])}</span>
            </button>
          ))}
        </div>

        <div className="credit-search">
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="جست‌وجو در کارنامه"
            aria-label="جست‌وجو در کارنامه"
          />
        </div>
      </div>

      <p className="timeline-status">
        {formatFaNumber(visible.length)} اثر
        {normalized ? " با این جست‌وجو" : ""}
      </p>

      <ul className="credit-list">
        {visible.map((credit) => (
          <li className="credit-row" key={`${credit.title}-${credit.year}-${credit.kind}`}>
            <span className="credit-row__year">{formatFaDigits(credit.year)}</span>
            <span className="credit-row__title">
              {credit.site.length > 0 ? (
                <Link href={credit.site[0].href}>{credit.title}</Link>
              ) : (
                credit.title
              )}
              {credit.site.length > 0 ? (
                <span className="credit-row__badge">در سایت</span>
              ) : null}
            </span>
            <span className="credit-row__kind">{kindLabels[credit.kind]}</span>
            <span className="credit-row__links">
              {credit.site.length > 0 ? (
                credit.site.map((match) => (
                  <Link key={match.href} href={match.href} className="credit-row__site">
                    {match.titleFa}
                  </Link>
                ))
              ) : (
                <>
                  <a
                    href={googleTitleUrl(credit.title, credit.year)}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    گوگل
                  </a>
                  <a
                    href={imdbTitleUrl(credit.title, credit.year)}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    IMDb
                  </a>
                </>
              )}
            </span>
          </li>
        ))}
      </ul>

      {visible.length === 0 ? (
        <p className="credit-empty">چیزی با این فیلترها پیدا نشد.</p>
      ) : null}
    </div>
  );
}
