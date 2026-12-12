import type { PhaseInfo, PhaseNumber, SagaId, SagaInfo } from "./types";

export const phases: PhaseInfo[] = [
  {
    number: 1,
    slug: "phase-one",
    name: "فاز یک",
    nameEn: "Phase One",
    years: "۲۰۰۸–۲۰۱۲",
    description:
      "شش فیلمی که قهرمانان را معرفی کردند و نخستین تیم انتقام‌جویان را روی پرده آوردند.",
    accent: "#e23636",
    accentSoft: "rgba(226, 54, 54, 0.16)",
    saga: "infinity",
  },
  {
    number: 2,
    slug: "phase-two",
    name: "فاز دو",
    nameEn: "Phase Two",
    years: "۲۰۱۳–۲۰۱۵",
    description:
      "جهان بزرگ‌تر می‌شود؛ از آسگارد و کهکشان تا شکاف درونی انتقام‌جویان.",
    accent: "#f5a524",
    accentSoft: "rgba(245, 165, 36, 0.16)",
    saga: "infinity",
  },
  {
    number: 3,
    slug: "phase-three",
    name: "فاز سه",
    nameEn: "Phase Three",
    years: "۲۰۱۶–۲۰۱۹",
    description:
      "اوج عصر بی‌نهایت؛ از جنگ داخلی تا نبرد نهایی با تانوس و پایان بازی.",
    accent: "#8b5cf6",
    accentSoft: "rgba(139, 92, 246, 0.16)",
    saga: "infinity",
  },
  {
    number: 4,
    slug: "phase-four",
    name: "فاز چهار",
    nameEn: "Phase Four",
    years: "۲۰۲۱–۲۰۲۲",
    description:
      "پس از پایان بازی، جهان‌های موازی و نسل تازه‌ای از قهرمانان وارد می‌شوند.",
    accent: "#2dd4bf",
    accentSoft: "rgba(45, 212, 191, 0.16)",
    saga: "multiverse",
  },
  {
    number: 5,
    slug: "phase-five",
    name: "فاز پنج",
    nameEn: "Phase Five",
    years: "۲۰۲۳–۲۰۲۵",
    description:
      "چندجهانی گسترش می‌یابد و تهدیدهای تازه‌ای از دل زمان و ابعاد دیگر سر برمی‌آورند.",
    accent: "#fb7185",
    accentSoft: "rgba(251, 113, 133, 0.16)",
    saga: "multiverse",
  },
  {
    number: 6,
    slug: "phase-six",
    name: "فاز شش",
    nameEn: "Phase Six",
    years: "۲۰۲۵–۲۰۲۷",
    description:
      "پایان ساگای چندجهانی؛ چهار شگفت‌انگیز، دووم و نبردی که سرنوشت جهان‌ها را تعیین می‌کند.",
    accent: "#fbbf24",
    accentSoft: "rgba(251, 191, 36, 0.16)",
    saga: "multiverse",
  },
];

export function getPhaseByNumber(number: PhaseNumber): PhaseInfo | undefined {
  return phases.find((phase) => phase.number === number);
}

export function getPhaseBySlug(slug: string): PhaseInfo | undefined {
  return phases.find((phase) => phase.slug === slug);
}

export function getSagaById(id: SagaId): SagaInfo | undefined {
  return sagas.find((saga) => saga.id === id);
}

export const sagas: SagaInfo[] = [
  {
    id: "infinity",
    name: "ساگای بی‌نهایت",
    nameEn: "The Infinity Saga",
    years: "۲۰۰۸–۲۰۱۹",
    description:
      "از تولد آیرونمن تا شکست تانوس؛ داستان شش سنگ ابدیت و قهرمانانی که جهان را نجات دادند.",
    phases: [1, 2, 3],
  },
  {
    id: "multiverse",
    name: "ساگای چندجهانی",
    nameEn: "The Multiverse Saga",
    years: "۲۰۲۱–۲۰۲۷",
    description:
      "پس از پایان بازی، درها به روی جهان‌های موازی باز می‌شود و تهدیدی تازه شکل می‌گیرد.",
    phases: [4, 5, 6],
  },
];
