// Local file storage for development. Moving online means replacing
// the functions in this file with database calls; nothing else changes.
import { promises as fs } from "fs";
import path from "path";
import { randomBytes } from "crypto";
import type { Invitation } from "./types";

const ROOT = path.join(process.cwd(), "data");
const INV = path.join(ROOT, "invitations");
export const UPLOADS = path.join(ROOT, "uploads");

const file = (id: string) => {
  if (!/^[a-z0-9]+$/.test(id)) throw new Error("bad id");
  return path.join(INV, `${id}.json`);
};

export async function listInvitations(): Promise<Invitation[]> {
  await fs.mkdir(INV, { recursive: true });
  const names = (await fs.readdir(INV)).filter((n) => n.endsWith(".json"));
  const all = await Promise.all(names.map(async (n) => JSON.parse(await fs.readFile(path.join(INV, n), "utf8")) as Invitation));
  return all.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getInvitation(id: string): Promise<Invitation | null> {
  try { return JSON.parse(await fs.readFile(file(id), "utf8")); } catch { return null; }
}

export async function getBySlug(slug: string): Promise<Invitation | null> {
  return (await listInvitations()).find((i) => i.slug === slug) ?? null;
}

export async function saveInvitation(inv: Invitation): Promise<void> {
  await fs.mkdir(INV, { recursive: true });
  const target = file(inv.id);
  const tmp = `${target}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(inv, null, 2));
  await fs.rename(tmp, target);
}

export async function deleteInvitation(id: string): Promise<void> {
  await fs.rm(file(id), { force: true });
}

export type ClientRequest = { id: string; name: string; phone: string; event: string; date: string; message: string; handled: boolean; createdAt: string };

const REQUESTS = path.join(ROOT, "requests.json");

export async function listRequests(): Promise<ClientRequest[]> {
  try { return JSON.parse(await fs.readFile(REQUESTS, "utf8")); } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return []; // nobody has sent one yet
    throw e; // a damaged file must never be replaced by an empty list
  }
}

// Two people can send a request at the same moment, so changes run one at a time: each one reads the list
// the one before it wrote.
let queue: Promise<unknown> = Promise.resolve();
function changeRequests(work: (items: ClientRequest[]) => ClientRequest[]): Promise<void> {
  const run = queue.catch(() => {}).then(async () => {
    const items = work(await listRequests());
    await fs.mkdir(ROOT, { recursive: true });
    const tmp = `${REQUESTS}.${process.pid}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(items, null, 2));
    await fs.rename(tmp, REQUESTS);
  });
  queue = run;
  return run;
}

export const saveRequest = (r: Omit<ClientRequest, "id" | "handled" | "createdAt">) =>
  changeRequests((items) => [{ ...r, id: randomBytes(8).toString("hex"), handled: false, createdAt: new Date().toISOString() }, ...items]);

export const markRequest = (id: string, handled: boolean) =>
  changeRequests((items) => items.map((r) => (r.id === id ? { ...r, handled } : r)));

export const deleteRequest = (id: string) => changeRequests((items) => items.filter((r) => r.id !== id));
