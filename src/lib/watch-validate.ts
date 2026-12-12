import { movies, seriesTitles } from "@/data/titles";
import { normalizeWatchState, type WatchState } from "@/lib/watch";

const movieSlugs = new Set(movies.map((item) => item.slug));
const episodeTotals = new Map(
  seriesTitles.map((item) => [item.slug, item.episodes ?? 0] as const),
);

/**
 * Rejects anything that is not part of the catalogue. This runs on the server
 * before writing to Pod and after reading, so stale or tampered data never
 * reaches the UI.
 */
export function sanitizeWatchState(value: unknown): WatchState {
  const base = normalizeWatchState(value);
  const watchedMovies = base.movies.filter((slug) => movieSlugs.has(slug));
  const watchedSeasons = base.seasons.filter((slug) => episodeTotals.has(slug));
  const episodes: Record<string, number[]> = {};

  for (const [slug, numbers] of Object.entries(base.episodes)) {
    const total = episodeTotals.get(slug);

    if (!total) {
      continue;
    }

    const valid = numbers.filter((number) => number >= 1 && number <= total);

    if (valid.length > 0) {
      episodes[slug] = valid;
    }
  }

  return {
    version: 1,
    updatedAt: base.updatedAt,
    movies: watchedMovies,
    seasons: watchedSeasons,
    episodes,
  };
}
