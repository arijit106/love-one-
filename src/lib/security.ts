import crypto from "crypto";

const SLUG_ALPHABET = "23456789abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ";

export function generatePublicSlug(length = 9): string {
  const bytes = crypto.randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += SLUG_ALPHABET[bytes[i] % SLUG_ALPHABET.length];
  }
  return out;
}

export function generateCreatorToken(): string {
  return crypto.randomBytes(24).toString("base64url");
}

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function timingSafeEqualStr(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}

export function isAdminAuthorized(req: Request): boolean {
  const secret = process.env.ADMIN_SECRET?.trim();
  if (!secret || secret === "change-this-to-a-strong-random-secret") {
    return false;
  }
  const provided = req.headers.get("x-admin-key")?.trim() || "";
  if (!provided) return false;
  return timingSafeEqualStr(provided, secret);
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip")?.trim() || "local";
}

// Simple in-memory sliding-window rate limiter per IP
const rateBuckets = new Map<string, number[]>();

export function checkRateLimit(
  bucketKey: string,
  limit: number,
  windowMs: number
): { allowed: boolean; remaining: number; resetInSec: number } {
  const now = Date.now();
  const windowStart = now - windowMs;
  const existing = (rateBuckets.get(bucketKey) || []).filter((ts) => ts > windowStart);

  if (existing.length >= limit) {
    const oldest = existing[0] ?? now;
    const resetInSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    rateBuckets.set(bucketKey, existing);
    return { allowed: false, remaining: 0, resetInSec };
  }

  existing.push(now);
  rateBuckets.set(bucketKey, existing);

  // Light opportunistic cleanup so memory stays bounded
  if (rateBuckets.size > 5000) {
    for (const [k, v] of rateBuckets.entries()) {
      const pruned = v.filter((ts) => ts > windowStart);
      if (pruned.length === 0) rateBuckets.delete(k);
      else rateBuckets.set(k, pruned);
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, limit - existing.length),
    resetInSec: Math.ceil(windowMs / 1000),
  };
}

export function detectImageMime(buffer: Buffer): { mime: string; ext: string } | null {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mime: "image/jpeg", ext: "jpg" };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return { mime: "image/png", ext: "png" };
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { mime: "image/webp", ext: "webp" };
  }
  return null;
}
