import { kv } from "@vercel/kv";

const WINDOW_HOURS = 3;
const WINDOW_SECONDS = WINDOW_HOURS * 60 * 60;
const KEY_PREFIX = "vibecheck:ratelimit:";

export interface RateLimitResult {
  allowed: boolean;
  remainingSeconds?: number;
  resetAt?: Date;
}

export async function checkRateLimit(ip: string): Promise<RateLimitResult> {
  const key = `${KEY_PREFIX}${ip}`;

  try {
    const existing = await kv.get<number>(key);

    if (existing !== null) {
      
      const ttl = await kv.ttl(key);
      const remainingSeconds = ttl > 0 ? ttl : 0;
      const resetAt = new Date(Date.now() + remainingSeconds * 1000);

      return {
        allowed: false,
        remainingSeconds,
        resetAt,
      };
    }

    
    await kv.set(key, Date.now(), { ex: WINDOW_SECONDS });

    return { allowed: true };
  } catch (error) {
    
    console.error("[RateLimiter] KV error:", error);
    return { allowed: true };
  }
}

export function formatRemainingTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}