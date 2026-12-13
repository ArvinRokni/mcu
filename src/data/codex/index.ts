import type { Title } from "@/data/types";
import { getTitleBySlug } from "@/data/titles";
import { artifacts } from "./artifacts";
import { heroes } from "./heroes";
import { locations } from "./locations";
import { villains } from "./villains";
import type { CodexEntity, EntityKind } from "./types";

export type { CodexEntity, EntityFact, EntityKind, EntityPart } from "./types";
export { kindLabels, kindOrder, kindPlural } from "./labels";

export const entities: CodexEntity[] = [...heroes, ...villains, ...artifacts, ...locations];

export function getEntityBySlug(slug: string): CodexEntity | undefined {
  return entities.find((entity) => entity.slug === slug);
}

export function getEntitiesByKind(kind: EntityKind): CodexEntity[] {
  return entities
    .filter((entity) => entity.kind === kind)
    .sort((a, b) => a.name.localeCompare(b.name, "fa"));
}

export function getEntityTitles(entity: CodexEntity): Title[] {
  return entity.appearances
    .map((slug) => getTitleBySlug(slug))
    .filter((title): title is Title => Boolean(title));
}

/** Entities that show up in one title, used on the title detail page. */
export function getEntitiesForTitle(slug: string): CodexEntity[] {
  return entities.filter((entity) => entity.appearances.includes(slug));
}

export function codexCounts(): Record<EntityKind, number> {
  const counts: Record<EntityKind, number> = {
    hero: 0,
    villain: 0,
    gear: 0,
    artifact: 0,
    location: 0,
  };

  for (const entity of entities) {
    counts[entity.kind] += 1;
  }

  return counts;
}

/** Related entities that actually resolve, so a typo cannot break a page. */
export function getRelated(entity: CodexEntity): CodexEntity[] {
  return (entity.related ?? [])
    .map((slug) => getEntityBySlug(slug))
    .filter((item): item is CodexEntity => Boolean(item));
}
