export type PhaseNumber = 1 | 2 | 3 | 4 | 5 | 6;

export type SagaId = "infinity" | "multiverse";

export type TitleStatus = "released" | "upcoming";

export type TitleImportance = "essential" | "important" | "optional";

export type TitleMedium = "live-action" | "animation";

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
