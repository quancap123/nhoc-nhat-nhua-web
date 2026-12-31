// Simple sliding-window in-memory rate limiter for auth & public lookup endpoints.
// Note: For multi-instance serverless deployments (e.g. Vercel), replace `store` with Redis / Upstash.
interface Bucket {
  timestamps: number[];
}

const store = new Map<string, Bucket>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
}

function pruneBucket(key: string, windowMs: number, now: number): Bucket {
  const cutoff = now - windowMs;
  const bucket = store.get(key) ?? { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((t) => t > cutoff);
  if (store.size > 5000) {
    for (const [k, b] of store.entries()) {
      if (b.timestamps.every((t) => t <= cutoff)) store.delete(k);
    }
  }
  return bucket;
}

export function peekRateLimit(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  const bucket = pruneBucket(key, windowMs, now);
  if (bucket.timestamps.length >= limit) {
    const oldest = bucket.timestamps[0] ?? now;
    return {
      allowed: false,
      remaining: 0,
      retryAfterSec: Math.max(1, Math.ceil((oldest + windowMs - now) / 1000)),
    };
  }
  return {
    allowed: true,
    remaining: Math.max(0, limit - bucket.timestamps.length),
    retryAfterSec: 0,
  };
}

export function recordRateLimitHit(key: string, windowMs: number): void {
  const now = Date.now();
  const bucket = pruneBucket(key, windowMs, now);
  bucket.timestamps.push(now);
  store.set(key, bucket);
}

export function resetRateLimit(key: string): void {
  store.delete(key);
}

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const status = peekRateLimit(key, limit, windowMs);
  if (!status.allowed) return status;
  recordRateLimitHit(key, windowMs);
  return {
    allowed: true,
    remaining: Math.max(0, status.remaining - 1),
    retryAfterSec: 0,
  };
}

export function getClientIp(request: Request): string {
  // Only trust forwarding headers when explicitly behind a trusted reverse proxy
  if (process.env.TRUST_PROXY === "true") {
    const forwarded = request.headers.get("x-forwarded-for");
    if (forwarded) {
      const first = forwarded.split(",")[0]?.trim();
      if (first) return first;
    }
    const real = request.headers.get("x-real-ip")?.trim();
    if (real) return real;
  }
  return "direct";
}
