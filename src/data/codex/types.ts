export type EntityKind = "hero" | "villain" | "gear" | "artifact" | "location";

/**
 * One piece of a costume, a weapon or a landmark. Each part gets a leader line
 * on the 3D model, so every part needs a short name and a sentence that
 * explains what it does.
 */
export interface EntityPart {
  name: string;
  nameEn?: string;
  tag: string;
  detail: string;
  /** Entity slugs (people, gear, places) tied to this specific part. Falls back to the entity's `related`. */
  related?: string[];
}

/** A resolved link to a person page, shown with a part. */
export interface CodexPersonLink {
  slug: string;
  name: string;
  nameEn: string;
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
