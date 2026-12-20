"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { titles } from "@/data/titles";
import { phases } from "@/data/phases";
import { importanceLabels, mediumLabels } from "@/lib/media";
import { useWatch } from "./watch-provider";

const options = {
  status: ["وضعیت انتشار", { released: "منتشرشده", upcoming: "آینده" }],
  kind: ["نوع اثر", { movie: "فیلم", series: "سریال" }],
  phase: ["فاز", Object.fromEntries(phases.map((phase) => [phase.number, phase.name]))],
  medium: ["نوع ساخت", mediumLabels],
  importance: ["اهمیت", importanceLabels],
  watch: ["وضعیت تماشا", { watched: "دیده‌شده", unwatched: "ندیده" }],
} as const;

type Field = keyof typeof options;
const fields = Object.keys(options) as Field[];

function useFilters() {
  const { ready, authenticated, isWatched } = useWatch();
  const [filters, setFilters] = useState<Partial<Record<Field, string>>>({});
  const available = fields.filter((field) => field !== "watch" || (ready && authenticated));
  const active = available.filter((field) => filters[field]);
  const filteredTitles = titles.filter((item) => active.every((field) => {
    if (field === "watch") return isWatched(item.slug) === (filters.watch === "watched");
    return String(item[field]) === filters[field];
  }));

  return {
    filteredTitles, available, filters, setFilters,
    hasFilters: active.length > 0,
    resetFilters: () => setFilters({}),
  };
}

const Context = createContext<ReturnType<typeof useFilters> | null>(null);

export function TimelineFilters({ children }: { children: ReactNode }) {
  return <Context.Provider value={useFilters()}>{children}</Context.Provider>;
}

export function useTimelineFilters() {
  const value = useContext(Context);
  if (!value) throw new Error("TimelineFilters provider missing");
  return value;
}

export function AdvancedFilters() {
  const { available, filters, setFilters } = useTimelineFilters();
  return (
    <div className="search-filters">
      {available.map((field) => {
        const [label, choices] = options[field];
        return (
          <label key={field}>
            {label}
            <select
              value={filters[field] ?? ""}
              onChange={(event) => setFilters({ ...filters, [field]: event.target.value })}
            >
              <option value="">همه</option>
              {Object.entries(choices).map(([value, name]) => (
                <option key={value} value={value}>{name}</option>
              ))}
            </select>
          </label>
        );
      })}
    </div>
  );
}
