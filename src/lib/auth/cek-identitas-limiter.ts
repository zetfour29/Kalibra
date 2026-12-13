const ipCekIdentitasRequests = new Map<string, { count: number; resetAt: number }>();

export function resetCekIdentitasRateLimit(): void {
  ipCekIdentitasRequests.clear();
}

export function checkCekIdentitasRateLimit(ip: string, limit: number): boolean {
  const now = Date.now();
  const entry = ipCekIdentitasRequests.get(ip);
  if (!entry || now > entry.resetAt) {
    ipCekIdentitasRequests.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= limit) {
    return false;
  }
  entry.count += 1;
  return true;
}
