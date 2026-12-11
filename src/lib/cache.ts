interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const store = new Map<string, CacheEntry<unknown>>();

export async function withTtlCache<T>(
  key: string,
  ttlMs: number,
  fetcher: () => Promise<T>,
  bypassCache = false
): Promise<{ data: T; cached: boolean }> {
  const now = Date.now();
  if (!bypassCache) {
    const hit = store.get(key);
    if (hit && hit.expiresAt > now) {
      return { data: hit.value as T, cached: true };
    }
  }

  const data = await fetcher();
  store.set(key, { value: data, expiresAt: now + ttlMs });
  return { data, cached: false };
}
