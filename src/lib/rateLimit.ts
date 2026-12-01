export interface RateLimitDecision {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAtMs: number;
  retryAfterSeconds: number;
}

export class SlidingWindowRateLimiter {
  private readonly maxRequests: number;
  private readonly windowMs: number;
  private readonly buckets = new Map<string, number[]>();

  constructor(maxRequests = 20, windowMs = 60_000) {
    this.maxRequests = Math.max(1, Math.floor(maxRequests));
    this.windowMs = Math.max(1000, Math.floor(windowMs));
  }

  check(key: string, nowMs = Date.now()): RateLimitDecision {
    const safeKey = key || 'anonymous';
    const windowStart = nowMs - this.windowMs;

    const existing = this.buckets.get(safeKey) ?? [];
    const active = existing.filter((timestamp) => timestamp > windowStart);

    if (active.length >= this.maxRequests) {
      this.buckets.set(safeKey, active);
      const oldest = active[0];
      const resetAtMs = oldest + this.windowMs;
      const retryAfterSeconds = Math.max(1, Math.ceil((resetAtMs - nowMs) / 1000));
      return {
        allowed: false,
        limit: this.maxRequests,
        remaining: 0,
        resetAtMs,
        retryAfterSeconds,
      };
    }

    active.push(nowMs);
    this.buckets.set(safeKey, active);

    // Periodically bound memory if thousands of distinct IPs hit the public API
    if (this.buckets.size > 5000) {
      this.prune(nowMs);
    }

    const oldest = active[0];
    return {
      allowed: true,
      limit: this.maxRequests,
      remaining: Math.max(0, this.maxRequests - active.length),
      resetAtMs: oldest + this.windowMs,
      retryAfterSeconds: 0,
    };
  }

  prune(nowMs = Date.now()): number {
    const windowStart = nowMs - this.windowMs;
    let removed = 0;
    for (const [key, timestamps] of this.buckets.entries()) {
      const active = timestamps.filter((t) => t > windowStart);
      if (active.length === 0) {
        this.buckets.delete(key);
        removed += 1;
      } else {
        this.buckets.set(key, active);
      }
    }
    return removed;
  }

  get activeKeyCount(): number {
    return this.buckets.size;
  }
}
