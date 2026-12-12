import type { Film, PhaseNumber } from "../types";
import { phaseOneFilms } from "./phase-one";
import { phaseTwoFilms } from "./phase-two";
import { phaseThreeFilms } from "./phase-three";
import { phaseFourFilms } from "./phase-four";
import { phaseFiveFilms } from "./phase-five";
import { phaseSixFilms } from "./phase-six";

export type { Film, PhaseNumber, SagaId } from "../types";

export const films: Film[] = [
  ...phaseOneFilms,
  ...phaseTwoFilms,
  ...phaseThreeFilms,
  ...phaseFourFilms,
  ...phaseFiveFilms,
  ...phaseSixFilms,
].sort((a, b) => Date.parse(a.releaseDate) - Date.parse(b.releaseDate));

export const releasedFilms = films.filter((film) => film.status === "released");

export const upcomingFilms = films.filter((film) => film.status === "upcoming");

export const latestFilm = films[films.length - 1];

export function getFilmBySlug(slug: string): Film | undefined {
  return films.find((film) => film.slug === slug);
}

export function getFilmsByPhase(phase: PhaseNumber): Film[] {
  return films.filter((film) => film.phase === phase);
}

export function getFilmPosition(slug: string): number {
  return films.findIndex((film) => film.slug === slug);
}

export function getAdjacentFilms(slug: string): {
  previous?: Film;
  next?: Film;
} {
  const index = getFilmPosition(slug);

  if (index === -1) {
    return {};
  }

  return {
    previous: index > 0 ? films[index - 1] : undefined,
    next: index < films.length - 1 ? films[index + 1] : undefined,
  };
}
