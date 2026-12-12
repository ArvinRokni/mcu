import type { Movie, PhaseNumber, Series, Title } from "../types";
import { phaseOneTitles } from "./phase-one";
import { phaseTwoTitles } from "./phase-two";
import { phaseThreeTitles } from "./phase-three";
import { phaseFourTitles } from "./phase-four";
import { phaseFiveTitles } from "./phase-five";
import { phaseSixTitles } from "./phase-six";
import { allSeries } from "./series";

export type {
  CastMember,
  MediaKind,
  Movie,
  PhaseNumber,
  SagaId,
  Series,
  Title,
  TitleStatus,
} from "../types";

export const titles: Title[] = [
  ...phaseOneTitles,
  ...phaseTwoTitles,
  ...phaseThreeTitles,
  ...phaseFourTitles,
  ...phaseFiveTitles,
  ...phaseSixTitles,
  ...allSeries,
].sort((a, b) => Date.parse(a.releaseDate) - Date.parse(b.releaseDate));

export const movies: Movie[] = titles.filter(
  (item): item is Movie => item.kind === "movie",
);

export const seriesTitles: Series[] = titles.filter(
  (item): item is Series => item.kind === "series",
);

export const releasedTitles = titles.filter((item) => item.status === "released");

export const upcomingTitles = titles.filter((item) => item.status === "upcoming");

export const latestTitle = titles[titles.length - 1];

export function getTitleBySlug(slug: string): Title | undefined {
  return titles.find((item) => item.slug === slug);
}

export function getTitlesByPhase(phase: PhaseNumber): Title[] {
  return titles.filter((item) => item.phase === phase);
}

export function getTitlePosition(slug: string): number {
  return titles.findIndex((item) => item.slug === slug);
}

export function getAdjacentTitles(slug: string): {
  previous?: Title;
  next?: Title;
} {
  const index = getTitlePosition(slug);

  if (index === -1) {
    return {};
  }

  return {
    previous: index > 0 ? titles[index - 1] : undefined,
    next: index < titles.length - 1 ? titles[index + 1] : undefined,
  };
}
