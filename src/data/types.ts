export type PhaseNumber = 1 | 2 | 3 | 4 | 5 | 6;

export type SagaId = "infinity" | "multiverse";

export type TitleStatus = "released" | "upcoming";

export type TitleImportance = "essential" | "important" | "optional";

export type TitleMedium = "live-action" | "animation";

/**
 * Titles that belong to a studio outside Marvel Studios but still feed into the
 * MCU (Sony's Spider-Man films, Fox's X-Men, Marvel Television on Netflix).
 * They sit in the phase they were listed under on the old watchlist page and
 * carry a badge instead of a saga.
 */
export type TitleUniverse = "sony" | "fox" | "netflix";

export type MediaKind = "movie" | "series";

export interface CastMember {
  name: string;
  character: string;
  photo?: string;
}

interface TitleBase {
  slug: string;
  title: string;
  titleFa: string;
  releaseDate: string;
  phase: PhaseNumber;
  status: TitleStatus;
  importance: TitleImportance;
  medium: TitleMedium;
  synopsis: string;
  cast: CastMember[];
  universe?: TitleUniverse;
  poster?: string;
  backdrop?: string;
}

export interface Movie extends TitleBase {
  kind: "movie";
  number: number;
  director: string;
  runtime?: number;
}

export interface Series extends TitleBase {
  kind: "series";
  creator: string;
  seasonNumber: number;
  episodes?: number;
  network: string;
  endDate?: string;
}

export type Title = Movie | Series;

export interface PhaseInfo {
  number: PhaseNumber;
  slug: string;
  name: string;
  nameEn: string;
  years: string;
  description: string;
  accent: string;
  accentSoft: string;
  saga: SagaId;
}

export interface SagaInfo {
  id: SagaId;
  name: string;
  nameEn: string;
  years: string;
  description: string;
  phases: PhaseNumber[];
}
