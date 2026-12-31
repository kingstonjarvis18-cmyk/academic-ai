/**
 * Academic Hub AI — Server Security, Rate Limiting & Input Validation
 */

interface RateLimitBucket {
  count: number;
  resetTime: number;
}

const rateLimitMap = new Map<string, RateLimitBucket>();
const deduplicationCache = new Map<string, number>();

// Clean up stale rate limit and deduplication entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of rateLimitMap.entries()) {
    if (now > bucket.resetTime) {
      rateLimitMap.delete(key);
    }
  }
  for (const [reqId, time] of deduplicationCache.entries()) {
    if (now - time > 10000) {
      deduplicationCache.delete(reqId);
    }
  }
}, 300000);

/**
 * Check if the client IP exceeds the sliding window rate limit
 * (Default: 60 requests per 60 seconds)
 */
export function checkRateLimit(
  ip: string = 'unknown',
  limit: number = 60,
  windowMs: number = 60000
): { allowed: boolean; remaining: number; resetTime: number } {
  const now = Date.now();
  let bucket = rateLimitMap.get(ip);

  if (!bucket || now > bucket.resetTime) {
    bucket = { count: 1, resetTime: now + windowMs };
    rateLimitMap.set(ip, bucket);
    return { allowed: true, remaining: limit - 1, resetTime: bucket.resetTime };
  }

  bucket.count += 1;
  const remaining = Math.max(0, limit - bucket.count);
  return {
    allowed: bucket.count <= limit,
    remaining,
    resetTime: bucket.resetTime,
  };
}

/**
 * Detect rapid duplicate request submissions using client-provided requestId
 */
export function isDuplicateRequest(requestId?: string): boolean {
  if (!requestId) return false;
  const now = Date.now();
  const existing = deduplicationCache.get(requestId);
  if (existing && now - existing < 3000) {
    return true;
  }
  deduplicationCache.set(requestId, now);
  return false;
}

/**
 * Validate incoming raw payload size (Max 500 KB to prevent memory exhaustion)
 */
export function validatePayloadSize(body: string | null | undefined, maxBytes: number = 512000): {
  valid: boolean;
  sizeBytes: number;
} {
  if (!body) return { valid: true, sizeBytes: 0 };
  const sizeBytes = Buffer.byteLength(body, 'utf8');
  return { valid: sizeBytes <= maxBytes, sizeBytes };
}
