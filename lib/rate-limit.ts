/* ============================================================
   Minimal in-memory rate limiter (fixed window).
   ------------------------------------------------------------
   A best-effort stopgap to blunt online brute-force against the
   provisional admin login. NOTE: state is per-process, so on a
   multi-instance serverless deployment it only throttles within a
   single warm instance. For strong guarantees, back this with a
   shared store (Upstash/Vercel KV) when real auth lands.
   ============================================================ */

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

/** Whether `key` is currently over its limit (does not increment). */
export function isRateLimited(
  key: string,
  limit: number,
  windowMs: number,
): { limited: boolean; retryAfter: number } {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || now > b.resetAt) return { limited: false, retryAfter: 0 };
  if (b.count >= limit) {
    return { limited: true, retryAfter: Math.ceil((b.resetAt - now) / 1000) };
  }
  return { limited: false, retryAfter: 0 };
}

/** Count one failed attempt against `key`. */
export function recordFailure(key: string, windowMs: number): void {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || now > b.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
  } else {
    b.count += 1;
  }
  // Opportunistic cleanup so the map can't grow unbounded.
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (now > v.resetAt) buckets.delete(k);
  }
}

/** Clear a key's failures (e.g. after a successful login). */
export function resetRateLimit(key: string): void {
  buckets.delete(key);
}
