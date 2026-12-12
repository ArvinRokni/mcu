"use client";

import { CheckIcon } from "@/components/icons";
import { useWatch } from "@/components/watch-provider";

interface WatchToggleProps {
  slug: string;
  kind: "movie" | "series";
  size?: "card" | "detail";
}

export function WatchToggle({ slug, kind, size = "detail" }: WatchToggleProps) {
  const { ready, isWatched, toggleMovie, toggleSeason } = useWatch();
  const watched = ready && isWatched(slug);
  const className = `watch-toggle watch-toggle--${size}${watched ? " is-watched" : ""}`;

  if (!ready) {
    return <span className={`${className} watch-toggle--placeholder`} aria-hidden="true" />;
  }

  return (
    <button
      type="button"
      className={className}
      aria-pressed={watched}
      onClick={() => (kind === "movie" ? toggleMovie(slug) : toggleSeason(slug))}
      title={watched ? "حذف علامت دیده‌شده" : "علامت‌گذاری به‌عنوان دیده‌شده"}
    >
      <CheckIcon aria-hidden="true" />
      <span>{watched ? "دیده‌شده" : "دیده نشده"}</span>
    </button>
  );
}
