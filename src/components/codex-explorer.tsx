"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { SearchIcon, XIcon } from "@/components/icons";
import type { EntityKind } from "@/data/codex/types";
import { kindLabels, kindOrder, kindPlural } from "@/data/codex/labels";
import { formatFaNumber } from "@/lib/format";

export interface CodexListItem {
  slug: string;
  kind: EntityKind;
  name: string;
  nameEn: string;
  alias?: string;
  tagline: string;
  titles: number;
  actor?: string;
}

type KindFilter = "all" | EntityKind;

function searchKey(value: string): string {
  return value
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\u200c\u200d]/g, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

function matches(item: CodexListItem, query: string): boolean {
  if (!query) {
    return true;
  }

  return (
    searchKey(item.name).includes(query) ||
    searchKey(item.nameEn).includes(query) ||
    (item.alias ? searchKey(item.alias).includes(query) : false) ||
    searchKey(item.tagline).includes(query) ||
    (item.actor ? searchKey(item.actor).includes(query) : false)
  );
}

export function CodexExplorer({ items }: { items: CodexListItem[] }) {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<KindFilter>("all");

  const counts = useMemo(() => {
    const result: Record<EntityKind, number> = {
      hero: 0,
      villain: 0,
      gear: 0,
      artifact: 0,
      location: 0,
    };

    for (const item of items) {
      result[item.kind] += 1;
    }

    return result;
  }, [items]);

  const key = searchKey(query);

  const groups = useMemo(() => {
    const visible = items.filter((item) => {
      if (kind !== "all" && item.kind !== kind) {
        return false;
      }

      return matches(item, key);
    });

    return kindOrder
      .map((itemKind) => ({
        kind: itemKind,
        items: visible
          .filter((item) => item.kind === itemKind)
          .sort((a, b) => a.name.localeCompare(b.name, "fa")),
      }))
      .filter((group) => group.items.length > 0);
  }, [items, kind, key]);

  const total = groups.reduce((sum, group) => sum + group.items.length, 0);

  return (
    <div className="codex-explorer">
      <div className="codex-toolbar">
        <label className="codex-search">
          <SearchIcon aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="جست‌وجو در نام، لقب یا بازیگر…"
            aria-label="جست‌وجو در دانشنامه"
          />
          {query ? (
            <button
              type="button"
              className="codex-search__clear"
              onClick={() => setQuery("")}
              aria-label="پاک‌کردن جست‌وجو"
            >
              <XIcon aria-hidden="true" />
            </button>
          ) : null}
        </label>

        <div className="codex-chips" role="group" aria-label="فیلتر نوع مدخل">
          <button
            type="button"
            className="codex-chip"
            aria-pressed={kind === "all"}
            onClick={() => setKind("all")}
          >
            همه
            <span>{formatFaNumber(items.length)}</span>
          </button>
          {kindOrder.map((itemKind) => (
            <button
              key={itemKind}
              type="button"
              className="codex-chip"
              aria-pressed={kind === itemKind}
              onClick={() => setKind(itemKind)}
            >
              {kindPlural[itemKind]}
              <span>{formatFaNumber(counts[itemKind])}</span>
            </button>
          ))}
        </div>

        <p className="codex-toolbar__count" aria-live="polite">
          {formatFaNumber(total)} مدخل
        </p>
      </div>

      {groups.length === 0 ? (
        <p className="codex-empty">
          چیزی با «{query}» پیدا نشد. نام انگلیسی یا لقب را هم می‌توانید امتحان کنید.
        </p>
      ) : (
        groups.map((group) => (
          <section className="codex-group" key={group.kind} aria-labelledby={`codex-${group.kind}`}>
            <div className="codex-group__head">
              <h2 className="codex-group__title" id={`codex-${group.kind}`}>
                {kindPlural[group.kind]}
              </h2>
              <span className="codex-group__count">{formatFaNumber(group.items.length)}</span>
            </div>

            <div className="codex-grid">
              {group.items.map((item) => (
                <Link className="codex-card" href={`/codex/${item.slug}`} key={item.slug}>
                  <span className={`codex-card__kind codex-card__kind--${item.kind}`}>
                    {kindLabels[item.kind]}
                  </span>
                  <span className="codex-card__name">{item.name}</span>
                  <span className="codex-card__en">
                    {item.nameEn}
                  </span>
                  {item.alias ? <span className="codex-card__alias">{item.alias}</span> : null}
                  <p className="codex-card__tagline">{item.tagline}</p>
                  <span className="codex-card__meta">
                    {item.titles > 0 ? `${formatFaNumber(item.titles)} اثر` : "بدون حضور ثبت‌شده"}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
