/**
 * Token bucket rate limiter — prevents API abuse and IP bans.
 * Sina Finance has no official rate limit docs, but staying under
 * 1 req/sec with occasional bursts is safe practice.
 */
class RateLimiter {
  private tokens: number;
  private lastRefill: number;
  private queue: Array<() => void> = [];

  constructor(
    private maxTokens: number,
    private refillIntervalMs: number
  ) {
    this.tokens = maxTokens;
    this.lastRefill = Date.now();
  }

  private refill(): void {
    const now = Date.now();
    const elapsed = now - this.lastRefill;
    const tokensToAdd = Math.floor(elapsed / this.refillIntervalMs) * 1;
    if (tokensToAdd > 0) {
      this.tokens = Math.min(this.maxTokens, this.tokens + tokensToAdd);
      this.lastRefill = now;
    }
  }

  async acquire(): Promise<void> {
    this.refill();

    if (this.tokens > 0) {
      this.tokens--;
      return;
    }

    // Wait for next token
    return new Promise((resolve) => {
      const waitMs = this.refillIntervalMs - (Date.now() - this.lastRefill);
      setTimeout(resolve, Math.max(0, waitMs));
    });
  }
}

// Global rate limiters
export const sinaLimiter = new RateLimiter(3, 1500); // 3 burst, 1 token per 1.5s

// Debounce helper: ensures function is called at most once per interval
export function debounce<T extends (...args: never[]) => unknown>(
  fn: T,
  delayMs: number
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return (...args: Parameters<T>) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      fn(...args);
    }, delayMs);
  };
}
