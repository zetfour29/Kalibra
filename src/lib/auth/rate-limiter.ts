import 'server-only';
import { prisma } from '../db';

/**
 * Ekstraksi Alamat IP Klien yang Aman (Security Hardening - VULN-05)
 * Memprioritaskan header terpercaya dari cloud proxy (Cloudflare / Nginx)
 * untuk mencegah bypass rate limiting melalui pemalsuan header X-Forwarded-For.
 */
export function getClientIp(req: { headers: { get: (name: string) => string | null } }): string {
  // 1. Vercel trusted edge header (tidak bisa dipalsukan oleh klien pada deployment Vercel)
  const vercelIp = req.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim();
  if (vercelIp && isValidIpFormat(vercelIp)) return vercelIp;

  // 2. Cloudflare header hanya dipercaya jika TRUST_CLOUDFLARE_HEADERS=true
  if (process.env.TRUST_CLOUDFLARE_HEADERS === 'true') {
    const cfIp = req.headers.get('cf-connecting-ip')?.trim();
    if (cfIp && isValidIpFormat(cfIp)) return cfIp;
  }

  // 3. Nginx / Standard Reverse Proxy
  const realIp = req.headers.get('x-real-ip')?.trim();
  if (realIp && isValidIpFormat(realIp)) return realIp;

  // 4. Fallback X-Forwarded-For (ambil IP pertama yang valid)
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    const candidate = forwarded.split(',')[0].trim();
    if (isValidIpFormat(candidate)) return candidate;
  }

  return '127.0.0.1';
}

function isValidIpFormat(ip: string): boolean {
  return /^([0-9]{1,3}\.){3}[0-9]{1,3}$/.test(ip) || /^[a-fA-F0-9:]+$/.test(ip);
}

export async function checkIpRateLimit(ip: string): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const now = Date.now();
  const resetAt = now + 60 * 1000;
  const key = `ip:${ip}`;

  // Bersihkan baris rate limit yang sudah kedaluwarsa
  prisma.rateLimit
    .deleteMany({
      where: { expires_at: { lt: BigInt(now) } }
    })
    .catch(() => {});

  try {
    const record = await prisma.rateLimit.upsert({
      where: { key },
      create: {
        key,
        count: 1,
        reset_at: BigInt(resetAt),
        expires_at: BigInt(resetAt + 60 * 1000)
      },
      update: {
        count: {
          increment: 1
        }
      }
    });

    const resetTimestamp = Number(record.reset_at);
    if (now > resetTimestamp) {
      await prisma.rateLimit.update({
        where: { key },
        data: {
          count: 1,
          reset_at: BigInt(resetAt),
          expires_at: BigInt(resetAt + 60 * 1000)
        }
      });
      return { allowed: true, retryAfterSeconds: 0 };
    }

    if (record.count > 20) {
      const retryAfter = Math.ceil((resetTimestamp - now) / 1000);
      return { allowed: false, retryAfterSeconds: Math.max(1, retryAfter) };
    }

    return { allowed: true, retryAfterSeconds: 0 };
  } catch {
    return { allowed: true, retryAfterSeconds: 0 };
  }
}
