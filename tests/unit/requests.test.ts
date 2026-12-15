import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";

// store.ts keeps its files under the current folder, so the test moves to an empty one before loading it.
process.chdir(fs.mkdtempSync(path.join(os.tmpdir(), "invitations-")));
const { deleteRequest, listRequests, markRequest, saveRequest } = await import("../../lib/store.ts");

const request = (n: number) => ({ name: `Client ${n}`, phone: "03000000", event: "wedding", date: "", message: "" });

test("thirty requests at the same moment are all kept", async () => {
  await Promise.all(Array.from({ length: 30 }, (_, i) => saveRequest(request(i))));
  assert.equal(new Set((await listRequests()).map((r) => r.name)).size, 30);
});

test("a new request is not lost while the admin marks and deletes others", async () => {
  const [a, b] = await listRequests();
  await Promise.all([markRequest(a.id, true), deleteRequest(b.id), saveRequest(request(99))]);
  const items = await listRequests();
  assert.equal(items.length, 30);
  assert.equal(items.find((r) => r.id === a.id)?.handled, true);
  assert.ok(items.some((r) => r.name === "Client 99"));
});

test("a damaged file is never overwritten", async () => {
  fs.writeFileSync("data/requests.json", '[{"name": "Cli');
  await assert.rejects(saveRequest(request(1)));
  assert.equal(fs.readFileSync("data/requests.json", "utf8"), '[{"name": "Cli');
});
