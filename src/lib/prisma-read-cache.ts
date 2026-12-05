/**
 * In-memory cache of successful read results.
 *
 * The cache is only consulted when a read query fails with a connection-level
 * error after all retries are exhausted. Successful queries always hit the
 * database and refresh the entry, so normal operation never serves stale data.
 * Any successful mutation clears the cache so admin edits are not masked.
 */

type CacheEntry = {
  value: unknown;
  storedAt: number;
};

const DEFAULT_TTL_MS = 6 * 60 * 60 * 1000;
const DEFAULT_MAX_ENTRIES = 200;

export function createReadCache(options?: {
  ttlMs?: number;
  maxEntries?: number;
}) {
  const ttlMs = options?.ttlMs ?? DEFAULT_TTL_MS;
  const maxEntries = options?.maxEntries ?? DEFAULT_MAX_ENTRIES;
  const entries = new Map<string, CacheEntry>();

  return {
    remember(key: string, value: unknown): void {
      if (!entries.has(key) && entries.size >= maxEntries) {
        const oldest = entries.keys().next().value;
        if (oldest !== undefined) entries.delete(oldest);
      }
      entries.set(key, { value, storedAt: Date.now() });
    },

    /** Returns the last good value only when it is still within the TTL. */
    getStale(key: string): unknown | undefined {
      const entry = entries.get(key);
      if (!entry) return undefined;

      if (Date.now() - entry.storedAt > ttlMs) {
        entries.delete(key);
        return undefined;
      }

      // Refresh recency so hot entries survive eviction.
      entries.delete(key);
      entries.set(key, entry);
      return entry.value;
    },

    clear(): void {
      entries.clear();
    },
  };
}

export function createReadCacheKey(
  operation: string,
  args: unknown,
  model?: string
): string {
  const serialized = JSON.stringify(args, (_key, value) =>
    typeof value === "bigint" ? `${value.toString()}n` : value
  );
  return `${model ?? "client"}:${operation}:${serialized ?? "undefined"}`;
}

export async function queryWithStaleFallback<T>(options: {
  operation: string;
  key: string;
  cache: ReturnType<typeof createReadCache>;
  isTransient: (error: unknown) => boolean;
  run: () => Promise<T>;
  onFallback?: (operation: string) => void;
}): Promise<T> {
  try {
    const result = await options.run();
    options.cache.remember(options.key, result);
    return result;
  } catch (error) {
    if (!options.isTransient(error)) throw error;
    const stale = options.cache.getStale(options.key);
    if (stale === undefined) throw error;
    options.onFallback?.(options.operation);
    return stale as T;
  }
}
