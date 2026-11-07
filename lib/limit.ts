import { headers } from "next/headers";

type Entry = { count: number; until: number };
const buckets = new Map<string, Entry>();

export async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || "local";
}

// Returns the minutes left when the key is blocked, otherwise 0.
export function blockedFor(key: string, max: number) {
  const e = buckets.get(key);
  if (!e) return 0;
  if (Date.now() > e.until) { buckets.delete(key); return 0; }
  return e.count >= max ? Math.ceil((e.until - Date.now()) / 60000) : 0;
}

export function hit(key: string, windowMinutes: number) {
  const e = buckets.get(key);
  if (e && Date.now() <= e.until) e.count += 1;
  else buckets.set(key, { count: 1, until: Date.now() + windowMinutes * 60000 });
}

export function clear(key: string) {
  buckets.delete(key);
}
