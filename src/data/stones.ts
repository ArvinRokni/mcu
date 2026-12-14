export type StoneId = "space" | "mind" | "reality" | "power" | "time" | "soul";

export interface StoneInfo {
  id: StoneId;
  /** Codex entry for this stone; the gem icon links here. */
  slug: string;
  /** Persian name used in labels and tooltips. */
  name: string;
  nameEn: string;
  /** The shape it was found in, for the detail page. */
  form: string;
  color: string;
  /** Wikipedia section that explains this stone. */
  wiki: string;
}

const wikiBase = "https://en.wikipedia.org/wiki/Infinity_Stones";

export const stones: StoneInfo[] = [
  {
    id: "space",
    slug: "space-stone",
    name: "سنگ فضا",
    nameEn: "Space Stone",
    form: "تسراکت",
    color: "#3d7ff0",
    wiki: `${wikiBase}#Space_Stone`,
  },
  {
    id: "mind",
    slug: "mind-stone",
    name: "سنگ ذهن",
    nameEn: "Mind Stone",
    form: "عصای لوکی و پیشانی ویژن",
    color: "#f2c53d",
    wiki: `${wikiBase}#Mind_Stone`,
  },
  {
    id: "reality",
    slug: "reality-stone",
    name: "سنگ واقعیت",
    nameEn: "Reality Stone",
    form: "اتر",
    color: "#d63b4a",
    wiki: `${wikiBase}#Reality_Stone`,
  },
  {
    id: "power",
    slug: "power-stone",
    name: "سنگ قدرت",
    nameEn: "Power Stone",
    form: "گوی",
    color: "#8f43d6",
    wiki: `${wikiBase}#Power_Stone`,
  },
  {
    id: "time",
    slug: "time-stone",
    name: "سنگ زمان",
    nameEn: "Time Stone",
    form: "چشم آگاموتو",
    color: "#2fae73",
    wiki: `${wikiBase}#Time_Stone`,
  },
  {
    id: "soul",
    slug: "soul-stone",
    name: "سنگ روح",
    nameEn: "Soul Stone",
    form: "وورمیر",
    color: "#f0872e",
    wiki: `${wikiBase}#Soul_Stone`,
  },
];

export const stoneById: Record<StoneId, StoneInfo> = Object.fromEntries(
  stones.map((stone) => [stone.id, stone]),
) as Record<StoneId, StoneInfo>;

/**
 * Stones that are visible in each title, keyed by title slug. Only tangible
 * appearances count: the Eye of Agamotto in No Way Home holds no stone any
 * more, so it is not listed there.
 */
export const stoneAppearances: Record<string, StoneId[]> = {
  "captain-america-the-first-avenger": ["space"],
  thor: ["space"],
  "the-avengers": ["space", "mind"],
  "captain-america-the-winter-soldier": ["mind"],
  "thor-the-dark-world": ["reality"],
  "guardians-of-the-galaxy": ["power"],
  "avengers-age-of-ultron": ["mind"],
  "captain-america-civil-war": ["mind"],
  "doctor-strange": ["time"],
  "thor-ragnarok": ["space", "time"],
  "avengers-infinity-war": ["space", "mind", "reality", "power", "time", "soul"],
  "captain-marvel": ["space"],
  "avengers-endgame": ["space", "mind", "reality", "power", "time", "soul"],
  "loki-season-1": ["space"],
};

export function getStonesForTitle(slug: string): StoneInfo[] {
  return (stoneAppearances[slug] ?? []).map((id) => stoneById[id]);
}
