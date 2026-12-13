export type EntityKind = "hero" | "villain" | "gear" | "artifact" | "location";

/**
 * One piece of a costume, a weapon or a landmark. These are the blocks the
 * exploded view spreads around the subject, so every part needs a short name
 * and a sentence that explains what it does.
 */
export interface EntityPart {
  name: string;
  nameEn?: string;
  tag: string;
  detail: string;
}

export interface EntityFact {
  label: string;
  value: string;
  english?: boolean;
}

export interface CodexEntity {
  slug: string;
  kind: EntityKind;
  name: string;
  nameEn: string;
  alias?: string;
  tagline: string;
  summary: string;
  facts: EntityFact[];
  parts: EntityPart[];
  /** Title slugs from src/data/titles. */
  appearances: string[];
  /** Cast name; links to /people/<slug> when set. */
  actor?: string;
  related?: string[];
  /** Optional drop-in image in public/codex/<slug>.(jpg|png|webp). */
  image?: string;
}
