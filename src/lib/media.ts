import type { TitleImportance, TitleMedium } from "@/data/types";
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

export const importanceLabels: Record<TitleImportance, string> = {
  essential: "ضروری",
  important: "مهم",
  optional: "اختیاری",
};

export const importanceNotes: Record<TitleImportance, string> = {
  essential: "بدون این اثر، خط اصلی داستان یا اثر بعدی را کامل نمی‌فهمید.",
  important:
    "خط اصلی داستان را نمی‌سازد، اما شخصیت‌ها و رخدادهایش در ادامه برمی‌گردند و ارزش دیدن دارد.",
  optional:
    "داستان اصلی را جلو نمی‌برد و می‌شود بی‌آن ادامه داد؛ بیشتر برای علاقه‌مندان و کامل‌کردن فهرست است.",
};

export function getImportanceLabel(item: Title): string {
  return importanceLabels[item.importance];
}

export const mediumLabels: Record<TitleMedium, string> = {
  "live-action": "لایواکشن",
  animation: "انیمیشن",
};

export function getMediumLabel(item: Title): string {
  return mediumLabels[item.medium];
}
