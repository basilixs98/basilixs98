import { Redis } from "@upstash/redis";

let redis: Redis | null = null;

function getRedis(): Redis | null {
  if (redis) return redis;

  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    return null;
  }

  redis = new Redis({ url, token });
  return redis;
}

export async function rateLimit(
  ip: string,
  limit: number = 10,
  window: number = 3600
): Promise<{ success: boolean; remaining: number }> {
  const client = getRedis();

  // If Redis is not configured, allow all requests
  if (!client) {
    return { success: true, remaining: limit };
  }

  try {
    const key = `rate-limit:${ip}`;
    const now = Math.floor(Date.now() / 1000);
    const windowStart = now - window;

    // Use a sorted set to track request timestamps
    const pipeline = client.pipeline();
    pipeline.zremrangebyscore(key, 0, windowStart);
    pipeline.zadd(key, { score: now, member: `${now}:${Math.random()}` });
    pipeline.zcard(key);
    pipeline.expire(key, window);

    const results = await pipeline.exec();
    const requestCount = (results[2] as number) || 0;
    const remaining = Math.max(0, limit - requestCount);
    const success = requestCount <= limit;

    return { success, remaining };
  } catch (error) {
    // On Redis errors, fail open (allow the request)
    console.error("Rate limit error:", error);
    return { success: true, remaining: limit };
  }
}
