"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { SearchIcon, XIcon } from "@/components/icons";
import { AdvancedFilters, useTimelineFilters } from "./timeline-filters";
import { formatFaNumber } from "@/lib/format";
import type { Title } from "@/data/types";

function normalize(text: string) {
  return text.toLowerCase().replace(/[يى]/g, "ی").replace(/ك/g, "ک")
    .replace(/[\s\u200c:-]+/g, "");
}

function matchesQuery(item: Title, key: string) {
  const credits = item.kind === "series" ? [item.creator, item.network, "سریال"] : [item.director, "فیلم"];
  return [item.titleFa, item.title, ...credits, ...item.cast.flatMap((actor) => [actor.name, actor.character])]
    .some((value) => normalize(value).includes(key));
}

export function HeaderSearch() {
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [advanced, setAdvanced] = useState(false);
  const { filteredTitles, hasFilters, resetFilters } = useTimelineFilters();
  const key = normalize(query);
  const matches = key ? filteredTitles.filter((item) => matchesQuery(item, key)) : filteredTitles;

  function close() {
    setQuery("");
    setAdvanced(false);
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  }

  return (
    <div
      role="search"
      className="header-search"
      data-filtered={hasFilters}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setQuery("");
          setAdvanced(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing || event.target instanceof HTMLSelectElement) return;
        const links = Array.from(event.currentTarget.querySelectorAll<HTMLAnchorElement>("a[data-entry]"));
        const index = links.indexOf(event.target as HTMLAnchorElement);
        if (event.key === "Escape") {
          event.preventDefault();
          close();
        } else if (event.key === "Enter" && event.target === input.current) {
          links[0]?.click();
        } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          const next = index + (event.key === "ArrowDown" ? 1 : -1);
          (links[next] ?? input.current)?.focus();
        }
      }}
    >
      <div className="header-search__field">
        <SearchIcon aria-hidden="true" />
        <input
          ref={input}
          type="search"
          aria-label="جست‌وجوی فیلم و سریال"
          placeholder="جست‌وجوی فیلم و سریال"
          autoComplete="off"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button
          type="button"
          aria-label="بستن جست‌وجو"
          onClick={close}
        >
          <XIcon aria-hidden="true" />
        </button>
        <div className="header-search__results">
          <div className="search-actions" onMouseDown={(event) => event.preventDefault()}>
            <button type="button" aria-expanded={advanced} onClick={() => setAdvanced(!advanced)}>
              جست‌وجوی پیشرفته {advanced ? "−" : "+"}
            </button>
            {hasFilters && (
              <button type="button" onClick={() => {
                input.current?.focus();
                resetFilters();
              }}>پاک‌کردن فیلترها</button>
            )}
          </div>
          {advanced && <AdvancedFilters />}
          {!key && (advanced || hasFilters) && (
            <Link href="/#timeline" onClick={close}>
              نمایش {formatFaNumber(matches.length)} اثر در تایم‌لاین
            </Link>
          )}
          {!matches.length && <p role="status">نتیجه‌ای پیدا نشد</p>}
          {key && matches.map((item) => (
            <Link
              key={item.slug}
              data-entry
              href={`/#entry-${item.slug}`}
              prefetch={false}
              onClick={close}
              onNavigate={(event) => {
                const card = document.getElementById(`entry-${item.slug}`);
                if (window.location.pathname !== "/" || !card) return;
                event.preventDefault();
                card.focus({ preventScroll: true });
                card.scrollIntoView({ block: "start" });
              }}
            >
              <span>{item.titleFa}<small dir="ltr">{item.title}</small></span>
              <small>{item.kind === "series"
                ? `فصل ${formatFaNumber(item.seasonNumber)}`
                : formatFaNumber(Number(item.releaseDate.slice(0, 4)))}</small>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
