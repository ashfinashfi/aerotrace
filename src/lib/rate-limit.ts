export const MAX_RATE_LIMIT_ENTRIES = 1000;

const rateLimitStore = new Map<string, number[]>();

export function extractClientIp(headers: Headers): string {
  const forwardedFor = headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstHop = forwardedFor.split(",")[0]?.trim();
    if (firstHop) return firstHop;
  }

  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  return "unknown";
}

export function clearRateLimitStore(): void {
  rateLimitStore.clear();
}

export function checkRateLimit(
  ip: string,
  maxRequests = 12,
  windowMs = 10 * 60 * 1000
): { allowed: boolean; remaining: number; retryAfterSec: number } {
  const now = Date.now();
  const cutoff = now - windowMs;
  const key = ip.trim() || "unknown";

  const existing = rateLimitStore.get(key);
  const validTimestamps = existing
    ? existing.filter((ts) => ts > cutoff)
    : [];

  if (validTimestamps.length >= maxRequests) {
    // Keep recency fresh
    rateLimitStore.delete(key);
    rateLimitStore.set(key, validTimestamps);
    const oldestInWindow = validTimestamps[0] ?? now;
    const retryAfterSec = Math.max(
      1,
      Math.ceil((oldestInWindow + windowMs - now) / 1000)
    );
    return {
      allowed: false,
      remaining: 0,
      retryAfterSec,
    };
  }

  // Purge expired entries before admitting a new key at capacity
  if (!rateLimitStore.has(key) && rateLimitStore.size >= MAX_RATE_LIMIT_ENTRIES) {
    for (const [entryIp, timestamps] of rateLimitStore.entries()) {
      const fresh = timestamps.filter((ts) => ts > cutoff);
      if (fresh.length === 0) {
        rateLimitStore.delete(entryIp);
      }
    }
    while (rateLimitStore.size >= MAX_RATE_LIMIT_ENTRIES) {
      const oldestIp = rateLimitStore.keys().next().value;
      if (oldestIp === undefined) break;
      rateLimitStore.delete(oldestIp);
    }
  }

  validTimestamps.push(now);
  rateLimitStore.delete(key);
  rateLimitStore.set(key, validTimestamps);

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - validTimestamps.length),
    retryAfterSec: 0,
  };
}
