import filmography from "@/data/filmography.json";
import { titles } from "@/data/titles";
import type { Title } from "@/data/types";
import { getPersonSlug } from "./people";

type RawCredit = {
  title: string;
  year: number;
  kind: "movie" | "series";
};

type RawPerson = {
  page: string;
  source: string;
  works: RawCredit[];
};

const people = (filmography as { people: Record<string, RawPerson> }).people;

export interface CastRole {
  character: string;
  title: Title;
}

export interface Person {
  name: string;
  slug: string;
  wikipedia?: string;
  /** Wikipedia article the credits were read from. */
  source?: string;
  credits: PersonCredit[];
  roles: CastRole[];
}

export interface PersonCredit extends RawCredit {
  /** Site pages for this credit, so a title we cover links inside the site. */
  site: Title[];
}

function normalizeTitle(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[’']/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

const castIndex = new Map<string, CastRole[]>();
const bySlug = new Map<string, string>();
const siteTitles = new Map<string, Title[]>();

for (const title of titles) {
  for (const member of title.cast) {
    const roles = castIndex.get(member.name) ?? [];
    roles.push({ character: member.character, title });
    castIndex.set(member.name, roles);
  }

  const key = normalizeTitle(title.title);
  const bucket = siteTitles.get(key) ?? [];
  bucket.push(title);
  siteTitles.set(key, bucket);
}

for (const name of castIndex.keys()) {
  bySlug.set(getPersonSlug(name), name);
}

/** Every actor credited on the site, sorted by name. */
export function getCastNames(): string[] {
  return [...castIndex.keys()].sort((a, b) => a.localeCompare(b, "en"));
}

export function getRolesOf(name: string): CastRole[] {
  return castIndex.get(name) ?? [];
}

function siteTitlesFor(creditTitle: string): Title[] {
  return siteTitles.get(normalizeTitle(creditTitle)) ?? [];
}

export function getPerson(name: string): Person | undefined {
  if (!castIndex.has(name)) {
    return undefined;
  }

  const record = people[name];

  const credits: PersonCredit[] = (record?.works ?? []).map((work) => ({
    ...work,
    site: siteTitlesFor(work.title),
  }));

  return {
    name,
    slug: getPersonSlug(name),
    wikipedia: record?.page,
    source: record?.source,
    credits: credits.sort((a, b) => b.year - a.year || a.title.localeCompare(b.title, "en")),
    roles: getRolesOf(name),
  };
}

export function getPersonBySlug(slug: string): Person | undefined {
  const name = bySlug.get(slug);
  return name ? getPerson(name) : undefined;
}

/** True when English Wikipedia gave us a filmography for this actor. */
export function hasFilmography(name: string): boolean {
  return (people[name]?.works.length ?? 0) > 0;
}
