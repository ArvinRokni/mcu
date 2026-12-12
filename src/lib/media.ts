import type { Movie, Series, Title } from "@/data/types";

export function isMovie(item: Title): item is Movie {
  return item.kind === "movie";
}

export function isSeries(item: Title): item is Series {
  return item.kind === "series";
}

export function getTitleHref(item: Title): string {
  return `${isSeries(item) ? "/series" : "/movies"}/${item.slug}`;
}

export function getKindLabel(item: Title): string {
  return isSeries(item) ? "سریال" : "فیلم";
}
