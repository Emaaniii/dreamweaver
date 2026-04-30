const CAPACITY = 5;
const REFILL_INTERVAL_MS = 60 * 60 * 1000;
const REFILL_RATE_PER_MS = CAPACITY / REFILL_INTERVAL_MS;

const buckets = new Map();

export function takeToken(ip) {
  const now = Date.now();
  const existing = buckets.get(ip);
  const bucket = existing || { tokens: CAPACITY, lastRefill: now };

  const elapsed = now - bucket.lastRefill;
  bucket.tokens = Math.min(CAPACITY, bucket.tokens + elapsed * REFILL_RATE_PER_MS);
  bucket.lastRefill = now;

  if (bucket.tokens < 1) {
    buckets.set(ip, bucket);
    const deficit = 1 - bucket.tokens;
    return {
      ok: false,
      retryAfterSeconds: Math.ceil(deficit / REFILL_RATE_PER_MS / 1000),
    };
  }

  bucket.tokens -= 1;
  buckets.set(ip, bucket);
  return { ok: true };
}

export function clientIp(request) {
  const fwd = request.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  return request.headers.get('x-real-ip') || 'local';
}
