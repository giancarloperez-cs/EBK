import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { makeProgressCode, readProgressCode, type SavedChoices } from "./progress-link.ts";
import type { Content } from "./types.ts";

const TODAY = "2027-01-10";
const content: Content = JSON.parse(
  readFileSync(new URL("../data/content.json", import.meta.url), "utf8"),
);
const choices: SavedChoices = {
  majorId: "health",
  grade: "11",
  schoolTypeIds: ["uc", "community"],
  experienceIds: ["cared-for-family", "translated"],
  yearIds: ["translated"],
  blockerIds: ["no-ride"],
  plan: [
    { id: "wlac-concurrent", status: "todo", checkedOn: TODAY },
    { id: "la-hip", status: "doing", checkedOn: TODAY },
    { id: "cs50x", status: "done", checkedOn: TODAY },
  ],
  rejectedIds: ["cosmos"],
};

test("a link brings back the same choices", () => {
  assert.deepEqual(readProgressCode(makeProgressCode(choices), content, TODAY), choices);
});

test("even with everything picked, the link holds only choice IDs", () => {
  const all = {
    ...choices,
    experienceIds: content.experiences.map(({ id }) => id),
    yearIds: content.experiences.map(({ id }) => id),
    plan: content.moves.map(({ id }) => ({ id, status: "doing" as const, checkedOn: TODAY })),
  };
  const code = makeProgressCode(all);
  assert.match(code, /^[a-z0-9.=&-]+$/);
  assert.ok(!code.includes(TODAY));
  assert.ok(code.length < 2000, `${code.length} characters`);
});

test("damaged or cut-off links are refused", () => {
  const code = makeProgressCode(choices);
  assert.equal(readProgressCode(code.slice(0, -9), content, TODAY), null);
  assert.equal(readProgressCode(code.replace("health", "nope"), content, TODAY), null);
  assert.equal(readProgressCode(code.replace("grade=11", "grade=99"), content, TODAY), null);
});

test("unknown IDs and personal text in a link are ignored", () => {
  const code = makeProgressCode(choices).replace("did=", "did=Jane Doe.");
  assert.deepEqual(readProgressCode(code, content, TODAY), choices);
});
