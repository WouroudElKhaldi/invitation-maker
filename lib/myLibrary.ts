// Elements the admin saved from their own designs ("My elements"), kept in data/library.json.
import { promises as fs } from "fs";
import path from "path";
import { randomBytes } from "crypto";
import type { SetPart } from "./library";

export type MyElement = { id: string; name: string; at: string; thumb: string; parts: SetPart[] };
const FILE = path.join(process.cwd(), "data", "library.json");

export async function listMine(): Promise<MyElement[]> {
  try { return JSON.parse(await fs.readFile(FILE, "utf8")); } catch { return []; }
}

async function write(all: MyElement[]) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(`${FILE}.tmp`, JSON.stringify(all));
  await fs.rename(`${FILE}.tmp`, FILE);
}

export async function addMine(e: Omit<MyElement, "id" | "at">) {
  const all = await listMine();
  const item = { ...e, id: randomBytes(8).toString("hex"), at: new Date().toISOString() };
  await write([item, ...all].slice(0, 200));
  return item;
}

export async function removeMine(id: string) {
  await write((await listMine()).filter((e) => e.id !== id));
}
