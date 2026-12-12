export const WATCH_STORAGE_KEY = "mcu-watch-v1";

/**
 * Key under which the watchlist lives inside the Pod `client_metadata` JSON.
 * Other keys are preserved, because Pod replaces the whole field on write.
 */
export const WATCH_METADATA_KEY = "mcuWatch";

export interface WatchState {
  version: 1;
  updatedAt: number;
  /** Slugs of watched films. */
  movies: string[];
  /** Slugs of watched series seasons (one entry per season). */
  seasons: string[];
  /** Watched episode numbers per season slug. */
  episodes: Record<string, number[]>;
}

const SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{0,79}$/;
const MAX_ITEMS = 500;
const MAX_EPISODES = 400;

export function emptyWatchState(): WatchState {
  return { version: 1, updatedAt: 0, movies: [], seasons: [], episodes: {} };
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function slugList(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const unique = new Set<string>();

  for (const entry of value) {
    if (typeof entry !== "string") {
      continue;
    }

    const slug = entry.trim().toLowerCase();

    if (SLUG_PATTERN.test(slug)) {
      unique.add(slug);
    }

    if (unique.size >= MAX_ITEMS) {
      break;
    }
  }

  return [...unique];
}

function episodeMap(value: unknown): Record<string, number[]> {
  const result: Record<string, number[]> = {};
  const entries = Object.entries(asRecord(value));

  for (const [slug, numbers] of entries.slice(0, MAX_ITEMS)) {
    if (!SLUG_PATTERN.test(slug) || !Array.isArray(numbers)) {
      continue;
    }

    const unique = new Set<number>();

    for (const entry of numbers) {
      if (typeof entry !== "number" || !Number.isInteger(entry) || entry < 1 || entry > 999) {
        continue;
      }

      unique.add(entry);

      if (unique.size >= MAX_EPISODES) {
        break;
      }
    }

    if (unique.size > 0) {
      result[slug] = [...unique].sort((left, right) => left - right);
    }
  }

  return result;
}

/**
 * Lenient parser for data that may come from localStorage or Pod. Invalid
 * entries are dropped instead of failing the whole state. Slugs are checked
 * against the catalogue on the server (see `sanitizeWatchState`).
 */
export function normalizeWatchState(value: unknown): WatchState {
  const record = asRecord(value);
  const updatedAt =
    typeof record.updatedAt === "number" && Number.isFinite(record.updatedAt)
      ? Math.max(0, Math.floor(record.updatedAt))
      : 0;

  return {
    version: 1,
    updatedAt,
    movies: slugList(record.movies),
    seasons: slugList(record.seasons),
    episodes: episodeMap(record.episodes),
  };
}

export function parseWatchState(raw: string | null | undefined): WatchState {
  if (!raw) {
    return emptyWatchState();
  }

  try {
    return normalizeWatchState(JSON.parse(raw));
  } catch {
    return emptyWatchState();
  }
}

export function mergeWatchStates(left: WatchState, right: WatchState): WatchState {
  const episodes: Record<string, number[]> = { ...left.episodes };

  for (const [slug, numbers] of Object.entries(right.episodes)) {
    const merged = new Set([...(episodes[slug] ?? []), ...numbers]);
    episodes[slug] = [...merged].sort((first, second) => first - second);
  }

  return {
    version: 1,
    updatedAt: Math.max(left.updatedAt, right.updatedAt),
    movies: [...new Set([...left.movies, ...right.movies])],
    seasons: [...new Set([...left.seasons, ...right.seasons])],
    episodes,
  };
}

export function hasWatchMarks(state: WatchState): boolean {
  return state.movies.length > 0 || state.seasons.length > 0 || Object.keys(state.episodes).length > 0;
}

export function toggleInList(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((entry) => entry !== value) : [...list, value];
}

export function toggleEpisode(state: WatchState, slug: string, episode: number): WatchState {
  const current = state.episodes[slug] ?? [];
  const next = current.includes(episode)
    ? current.filter((entry) => entry !== episode)
    : [...current, episode].sort((left, right) => left - right);

  const episodes = { ...state.episodes };

  if (next.length > 0) {
    episodes[slug] = next;
  } else {
    delete episodes[slug];
  }

  return { ...state, episodes };
}
