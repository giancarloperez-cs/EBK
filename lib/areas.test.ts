import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { getStanding, joinNames, missingAreas } from "./areas.ts";
import type { Content, Student } from "./types.ts";

const content: Content = JSON.parse(
  readFileSync(new URL("../data/content.json", import.meta.url), "utf8"),
);
const student: Student = {
  grade: "11",
  majorId: "health",
  schoolTypeIds: ["uc"],
  experienceIds: ["worked-job", "translated"],
  yearIds: ["translated"],
  blockerIds: [],
};

test("missingAreas lists the gaps, biggest first", () => {
  assert.deepEqual(missingAreas(student, content), ["show"]);
  const nothing = { ...student, experienceIds: [], yearIds: [] };
  assert.deepEqual(missingAreas(nothing, content), ["depth", "show", "help", "adult"]);
});

test("a 1+ year mark left over from something they untapped doesn't count", () => {
  assert.ok(missingAreas({ ...student, experienceIds: ["worked-job"] }, content).includes("depth"));
});

test("getStanding uses words, names what they tapped, and never shows a number score", () => {
  const byId = Object.fromEntries(getStanding(student, content).map((s) => [s.id, s]));
  assert.match(byId.depth.text, /Translated for someone/);
  assert.match(byId.adult.text, /Maybe your boss\. We can’t know until you ask/);
  assert.equal(byId.show.missing, true);
  for (const { text } of Object.values(byId)) assert.doesNotMatch(text, /%|\d\/\d/);
});

test("joinNames reads like a sentence", () => {
  assert.equal(joinNames(["a"]), "a");
  assert.equal(joinNames(["a", "b", "c"]), "a, b and c");
  assert.equal(joinNames(["a", "b"], "or"), "a or b");
});
