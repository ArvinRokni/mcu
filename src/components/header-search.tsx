"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { SearchIcon, XIcon } from "@/components/icons";

type SearchItem = { href: string; title: string; titleFa: string; detail: string };

function normalize(text: string) {
  return text.toLowerCase().replace(/[يى]/g, "ی").replace(/ك/g, "ک")
    .replace(/[\s\u200c:-]+/g, "");
}

export function HeaderSearch({ items }: { items: SearchItem[] }) {
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const key = normalize(query);
  const matches = key ? items.filter(({ title, titleFa }) =>
    normalize(title).includes(key) || normalize(titleFa).includes(key)
  ) : [];

  return (
    <div
      role="search"
      className="header-search"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setQuery("");
      }}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing) return;
        const links = Array.from(event.currentTarget.querySelectorAll("a"));
        const index = links.indexOf(event.target as HTMLAnchorElement);
        if (event.key === "Escape") {
          event.preventDefault();
          (event.target as HTMLElement).blur();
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
          onClick={(event) => event.currentTarget.blur()}
        >
          <XIcon aria-hidden="true" />
        </button>
        {key && (
          <div className="header-search__results">
            {!matches.length && <p role="status">نتیجه‌ای پیدا نشد</p>}
            {matches.map(({ href, titleFa, title, detail }) => (
              <Link key={href} href={href} prefetch={false} onClick={(event) => {
                setQuery("");
                input.current?.blur();
                event.currentTarget.blur();
              }}>
                <span>{titleFa}<small dir="ltr">{title}</small></span>
                <small>{detail}</small>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
