import "server-only";

/**
 * Simple per-visitor limit kept in memory. Each server instance counts separately,
 * so treat it as a brake, not a guarantee. Use a shared store (for example Redis) for production.
 */
const hits = new Map<string, number[]>();

export function allow(request: Request, bucket: string, max: number, windowMs = 60_000): boolean {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) { hits.set(key, recent); return false; }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (v.every((t) => now - t >= windowMs)) hits.delete(k);
  return true;
}
