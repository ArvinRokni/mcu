"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  WATCH_STORAGE_KEY,
  emptyWatchState,
  hasWatchMarks,
  mergeWatchStates,
  normalizeWatchState,
  parseWatchState,
  toggleEpisode,
  toggleInList,
  type WatchState,
} from "@/lib/watch";

export interface WatchUser {
  id: string;
  name: string;
  username?: string;
  picture?: string;
}

type Status = "loading" | "anonymous" | "authenticated";

interface WatchContextValue {
  ready: boolean;
  status: Status;
  authenticated: boolean;
  loginEnabled: boolean;
  user: WatchUser | null;
  watch: WatchState;
  saving: boolean;
  syncError: string | null;
  watchedCount: number;
  isWatched: (slug: string) => boolean;
  isEpisodeWatched: (slug: string, episode: number) => boolean;
  toggleMovie: (slug: string) => void;
  toggleSeason: (slug: string) => void;
  toggleEpisode: (slug: string, episode: number) => void;
}

const WatchContext = createContext<WatchContextValue | null>(null);

const SAVE_DELAY = 450;

function readLocal(): WatchState {
  try {
    return parseWatchState(window.localStorage.getItem(WATCH_STORAGE_KEY));
  } catch {
    return emptyWatchState();
  }
}

function writeLocal(state: WatchState): void {
  try {
    window.localStorage.setItem(WATCH_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or a full quota: the in-memory state still works.
  }
}

function clearLocal(): void {
  try {
    window.localStorage.removeItem(WATCH_STORAGE_KEY);
  } catch {
    // Ignore storage failures.
  }
}

export function WatchProvider({ children }: { children: ReactNode }) {
  const [watch, setWatch] = useState<WatchState>(() =>
    typeof window === "undefined" ? emptyWatchState() : readLocal(),
  );
  const [status, setStatus] = useState<Status>("loading");
  const [user, setUser] = useState<WatchUser | null>(null);
  const [loginEnabled, setLoginEnabled] = useState(false);
  const [saving, setSaving] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const stateRef = useRef<WatchState>(watch);
  const statusRef = useRef<Status>("loading");
  const baseRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const pendingRef = useRef(false);

  const adopt = useCallback((next: WatchState) => {
    stateRef.current = next;
    setWatch(next);
  }, []);

  const updateStatus = useCallback((next: Status) => {
    statusRef.current = next;
    setStatus(next);
  }, []);

  const push = useCallback(
    async (next: WatchState, base: number) => {
      pendingRef.current = false;
      setSaving(true);
      setSyncError(null);

      try {
        const response = await fetch("/api/watch", {
          method: "PUT",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ state: next, base }),
          keepalive: true,
        });

        if (response.status === 401) {
          updateStatus("anonymous");
          setUser(null);
          return;
        }

        if (!response.ok) {
          throw new Error("save failed");
        }

        const data = (await response.json()) as { state?: unknown };
        const saved = normalizeWatchState(data.state);
        baseRef.current = saved.updatedAt;
        adopt(saved);
      } catch {
        setSyncError("ذخیره در حساب پاد انجام نشد؛ تغییرات فعلی در همین دستگاه نگه داشته می‌شود.");
        writeLocal(stateRef.current);
      } finally {
        setSaving(false);
      }
    },
    [adopt, updateStatus],
  );

  const schedule = useCallback(
    (next: WatchState) => {
      if (statusRef.current !== "authenticated") {
        writeLocal(next);
        return;
      }

      pendingRef.current = true;

      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }

      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        void push(stateRef.current, baseRef.current);
      }, SAVE_DELAY);
    },
    [push],
  );

  const mutate = useCallback(
    (change: (current: WatchState) => WatchState) => {
      const next: WatchState = { ...change(stateRef.current), version: 1, updatedAt: Date.now() };
      adopt(next);
      schedule(next);
    },
    [adopt, schedule],
  );

  useEffect(() => {
    let cancelled = false;

    const start = async () => {
      let session: {
        authenticated?: boolean;
        user?: WatchUser | null;
        loginEnabled?: boolean;
      } = {};

      try {
        const response = await fetch("/api/session", { cache: "no-store" });
        session = await response.json();
      } catch {
        // Offline or blocked: keep the local watchlist.
      }

      if (cancelled) {
        return;
      }

      setLoginEnabled(Boolean(session.loginEnabled));

      if (!session.authenticated || !session.user) {
        updateStatus("anonymous");
        return;
      }

      setUser(session.user);
      updateStatus("authenticated");

      let server = emptyWatchState();

      try {
        const response = await fetch("/api/watch", { cache: "no-store" });

        if (response.ok) {
          const data = (await response.json()) as { state?: unknown };
          server = normalizeWatchState(data.state);
        }
      } catch {
        // Keep going with an empty state; the first save will retry.
      }

      if (cancelled) {
        return;
      }

      baseRef.current = server.updatedAt;
      const local = stateRef.current;
      const merged = hasWatchMarks(local) ? mergeWatchStates(server, local) : server;
      adopt(merged);

      if (hasWatchMarks(local)) {
        clearLocal();
        void push(merged, server.updatedAt);
      }
    };

    void start();

    return () => {
      cancelled = true;
    };
  }, [adopt, push, updateStatus]);

  useEffect(() => {
    const flush = () => {
      if (statusRef.current !== "authenticated" || !pendingRef.current) {
        return;
      }

      pendingRef.current = false;
      void fetch("/api/watch", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ state: stateRef.current, base: baseRef.current }),
        keepalive: true,
      }).catch(() => undefined);
    };

    window.addEventListener("pagehide", flush);

    return () => {
      window.removeEventListener("pagehide", flush);

      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const isWatched = useCallback(
    (slug: string) => stateRef.current.movies.includes(slug) || stateRef.current.seasons.includes(slug),
    [],
  );

  const isEpisodeWatched = useCallback(
    (slug: string, episode: number) => (stateRef.current.episodes[slug] ?? []).includes(episode),
    [],
  );

  const toggleMovie = useCallback(
    (slug: string) => {
      mutate((current) => ({ ...current, movies: toggleInList(current.movies, slug) }));
    },
    [mutate],
  );

  const toggleSeason = useCallback(
    (slug: string) => {
      mutate((current) => ({ ...current, seasons: toggleInList(current.seasons, slug) }));
    },
    [mutate],
  );

  const toggleEpisodeMark = useCallback(
    (slug: string, episode: number) => {
      mutate((current) => toggleEpisode(current, slug, episode));
    },
    [mutate],
  );

  const watchedCount = useMemo(
    () => new Set([...watch.movies, ...watch.seasons]).size,
    [watch.movies, watch.seasons],
  );

  const value = useMemo<WatchContextValue>(
    () => ({
      ready: status !== "loading",
      status,
      authenticated: status === "authenticated",
      loginEnabled,
      user,
      watch,
      saving,
      syncError,
      watchedCount,
      isWatched,
      isEpisodeWatched,
      toggleMovie,
      toggleSeason,
      toggleEpisode: toggleEpisodeMark,
    }),
    [
      status,
      loginEnabled,
      user,
      watch,
      saving,
      syncError,
      watchedCount,
      isWatched,
      isEpisodeWatched,
      toggleMovie,
      toggleSeason,
      toggleEpisodeMark,
    ],
  );

  return <WatchContext.Provider value={value}>{children}</WatchContext.Provider>;
}

export function useWatch(): WatchContextValue {
  const context = useContext(WatchContext);

  if (!context) {
    throw new Error("useWatch must be used inside WatchProvider");
  }

  return context;
}
