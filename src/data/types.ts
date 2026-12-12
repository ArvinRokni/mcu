export type PhaseNumber = 1 | 2 | 3 | 4 | 5 | 6;

export type SagaId = "infinity" | "multiverse";

export type FilmStatus = "released" | "upcoming";

export interface CastMember {
  name: string;
  character: string;
  photo?: string;
}

export interface Film {
  slug: string;
  number: number;
  title: string;
  titleFa: string;
  releaseDate: string;
  phase: PhaseNumber;
  status: FilmStatus;
  director: string;
  runtime?: number;
  synopsis: string;
  cast: CastMember[];
  poster?: string;
  backdrop?: string;
}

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
