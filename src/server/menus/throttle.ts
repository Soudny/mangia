/**
 * Sliding-window rate limit kept in memory (single process).
 * `hit` records an attempt and says whether it is allowed.
 */
export class SlidingWindowThrottle {
  private readonly hits = new Map<string, number[]>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
    private readonly now: () => number = Date.now,
    private readonly maxKeys = 10_000,
  ) {}

  hit(key: string): boolean {
    const now = this.now();
    const recent = (this.hits.get(key) ?? []).filter((t) => now - t < this.windowMs);
    if (recent.length >= this.limit) {
      this.hits.set(key, recent);
      return false;
    }
    recent.push(now);
    this.hits.delete(key);
    this.hits.set(key, recent);
    this.prune(now);
    return true;
  }

  private prune(now: number): void {
    if (this.hits.size <= this.maxKeys) return;
    for (const [key, times] of this.hits) {
      if (this.hits.size <= this.maxKeys * 0.9) break;
      if (times.every((t) => now - t >= this.windowMs) || this.hits.size > this.maxKeys) this.hits.delete(key);
    }
  }
}
