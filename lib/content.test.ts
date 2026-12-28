import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import type { Content } from "./types.ts";

const content: Content = JSON.parse(
  readFileSync(new URL("../data/content.json", import.meta.url), "utf8"),
);
const { experiences, tracks, moves } = content;

test("every ID is unique and every link points to a real track", () => {
  for (const list of [experiences, tracks, moves]) {
    assert.equal(new Set(list.map((item) => item.id)).size, list.length);
  }
  const trackIds = new Set(tracks.map((track) => track.id));
  for (const experience of experiences) {
    assert.ok(experience.trackIds.length > 0);
    assert.ok(experience.trackIds.every((id) => trackIds.has(id)));
  }
  assert.ok(moves.every((move) => trackIds.has(move.trackId)));
});

test("grades, needs and dates use values the app understands", () => {
  const isDate = (text: string) =>
    /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text));
  for (const move of moves) {
    assert.ok(move.grades.length > 0);
    assert.ok(
      move.grades.every((g) => ["9", "10", "11", "12", "college"].includes(g)),
    );
    assert.ok(
      move.needs.every((n) => ["money", "rides", "time", "family"].includes(n)),
    );
    assert.ok(move.deadline === null || isDate(move.deadline));
    assert.ok(isDate(move.lastChecked));
  }
});
