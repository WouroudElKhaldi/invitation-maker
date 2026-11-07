// Guest lists, one file per invitation. Like store.ts, this is the part to
// replace with database calls when the site goes online.
import { promises as fs } from "fs";
import path from "path";
import { randomBytes } from "crypto";
import type { Guest } from "./types";

const DIR = path.join(process.cwd(), "data", "guests");

const file = (invId: string) => {
  if (!/^[a-z0-9]+$/.test(invId)) throw new Error("bad id");
  return path.join(DIR, `${invId}.json`);
};

export async function listGuests(invId: string): Promise<Guest[]> {
  try { return JSON.parse(await fs.readFile(file(invId), "utf8")); } catch { return []; }
}

// Guests can reply at the same moment, so changes to one list run one at a time.
const queues = new Map<string, Promise<unknown>>();
function change<T>(invId: string, work: (guests: Guest[]) => { guests: Guest[]; result: T }): Promise<T> {
  const run = (queues.get(invId) ?? Promise.resolve()).catch(() => {}).then(async () => {
    const { guests, result } = work(await listGuests(invId));
    await fs.mkdir(DIR, { recursive: true });
    const target = file(invId), tmp = `${target}.${process.pid}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(guests, null, 2));
    await fs.rename(tmp, target);
    return result;
  });
  queues.set(invId, run);
  return run;
}

export type NewGuest = Pick<Guest, "name" | "phone" | "seats" | "group" | "table">;

const make = (g: NewGuest, source: Guest["source"]): Guest => ({
  ...g, id: randomBytes(8).toString("hex"), token: randomBytes(16).toString("hex"), source,
  status: "waiting", count: 0, message: "", openedAt: "", repliedAt: "", sentAt: "", createdAt: new Date().toISOString(),
});

export const addGuests = (invId: string, items: NewGuest[]) =>
  change(invId, (guests) => ({ guests: [...guests, ...items.map((g) => make(g, "list"))], result: items.length }));

export const updateGuest = (invId: string, id: string, patch: Partial<Pick<Guest, "name" | "phone" | "seats" | "group" | "table" | "status" | "count" | "sentAt">>) =>
  change(invId, (guests) => ({ guests: guests.map((g) => (g.id === id ? { ...g, ...patch } : g)), result: true }));

export const removeGuest = (invId: string, id: string) =>
  change(invId, (guests) => ({ guests: guests.filter((g) => g.id !== id), result: true }));

export async function deleteGuests(invId: string) {
  await fs.rm(file(invId), { force: true });
}

type Reply = Pick<Guest, "status" | "count" | "message">;

export const replyAsGuest = (invId: string, token: string, reply: Reply) =>
  change(invId, (guests) => ({
    guests: guests.map((g) => (g.token === token ? { ...g, ...reply, repliedAt: new Date().toISOString() } : g)),
    result: true,
  }));

// A reply from the shared link. It is always a new row, so nobody can overwrite another guest.
export const replyOpen = (invId: string, name: string, reply: Reply) =>
  change(invId, (guests) => ({
    guests: [...guests, { ...make({ name, phone: "", seats: reply.count || 1, group: "", table: "" }, "open"), ...reply, repliedAt: new Date().toISOString() }],
    result: true,
  }));

export const markOpened = (invId: string, token: string) =>
  change(invId, (guests) => ({ guests: guests.map((g) => (g.token === token && !g.openedAt ? { ...g, openedAt: new Date().toISOString() } : g)), result: true }));
