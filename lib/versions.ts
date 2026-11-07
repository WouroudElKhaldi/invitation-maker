// Named versions of an invitation: a copy of its design and wording at a moment, kept in data/versions/<id>.json.
import { promises as fs } from "fs";
import path from "path";
import { randomBytes } from "crypto";
import type { Invitation } from "./types";

export type Snapshot = Pick<Invitation, "design" | "details" | "blocks" | "languages" | "primaryLang">;
export type Version = { id: string; name: string; at: string; thumb: string; snap: Snapshot };
const DIR = path.join(process.cwd(), "data", "versions");
const MAX = 50;
const fileOf = (id: string) => {
  if (!/^[a-z0-9]+$/.test(id)) throw new Error("bad id");
  return path.join(DIR, `${id}.json`);
};

export async function listVersions(invId: string): Promise<Version[]> {
  try { return JSON.parse(await fs.readFile(fileOf(invId), "utf8")); } catch { return []; }
}

async function write(invId: string, all: Version[]) {
  await fs.mkdir(DIR, { recursive: true });
  await fs.writeFile(`${fileOf(invId)}.tmp`, JSON.stringify(all));
  await fs.rename(`${fileOf(invId)}.tmp`, fileOf(invId));
}

export const snapshotOf = (inv: Invitation): Snapshot => structuredClone({ design: inv.design, details: inv.details, blocks: inv.blocks, languages: inv.languages, primaryLang: inv.primaryLang });

export async function addVersion(inv: Invitation, name: string, thumb: string) {
  const v: Version = { id: randomBytes(6).toString("hex"), name, at: new Date().toISOString(), thumb, snap: snapshotOf(inv) };
  await write(inv.id, [v, ...(await listVersions(inv.id))].slice(0, MAX));
  return v;
}

export async function removeVersion(invId: string, vid: string) {
  await write(invId, (await listVersions(invId)).filter((v) => v.id !== vid));
}

export async function deleteVersions(invId: string) {
  await fs.rm(fileOf(invId), { force: true });
}
