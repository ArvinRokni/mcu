import { readClientMetadata, writeClientMetadata, type PodIdentity } from "@/lib/pod";
import { WATCH_METADATA_KEY, emptyWatchState, mergeWatchStates, type WatchState } from "@/lib/watch";
import { sanitizeWatchState } from "@/lib/watch-validate";

const chains = new Map<string, Promise<unknown>>();

/** Serializes read-modify-write cycles per account inside this process. */
function withLock<T>(key: string, task: () => Promise<T>): Promise<T> {
  const previous = chains.get(key) ?? Promise.resolve();
  const next = previous.catch(() => undefined).then(task);
  chains.set(key, next);
  const release = () => {
    if (chains.get(key) === next) {
      chains.delete(key);
    }
  };
  void next.then(release, release);
  return next;
}

export async function loadWatchState(identity: PodIdentity): Promise<WatchState> {
  const metadata = await readClientMetadata(identity);
  return sanitizeWatchState(metadata[WATCH_METADATA_KEY] ?? emptyWatchState());
}

export interface SaveResult {
  state: WatchState;
  conflict: boolean;
}

/**
 * Pod replaces `client_metadata` on every write, so the document is read,
 * merged and written back. `base` is the revision the browser had loaded; if
 * it no longer matches, both sides are merged instead of overwriting a newer
 * change from another tab or device.
 */
export async function saveWatchState(
  identity: PodIdentity,
  incoming: WatchState,
  base: number,
): Promise<SaveResult> {
  return withLock(identity.value, async () => {
    const metadata = await readClientMetadata(identity);
    const current = sanitizeWatchState(metadata[WATCH_METADATA_KEY] ?? emptyWatchState());
    const conflict = base !== current.updatedAt;
    const state = conflict ? mergeWatchStates(current, incoming) : incoming;
    const updatedAt = Math.max(Date.now(), state.updatedAt, current.updatedAt + 1);
    const next: WatchState = { ...state, version: 1, updatedAt };

    await writeClientMetadata(identity, { ...metadata, [WATCH_METADATA_KEY]: next });

    return { state: next, conflict };
  });
}
