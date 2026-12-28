import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import type { Content } from "./types.ts";

const content: Content = JSON.parse(
  readFileSync(new URL("../data/content.json", import.meta.url), "utf8"),
);
const { goals, areas, classes, experiences, moves } = content;

test("every ID is unique and every link points to something real", () => {
  const idsOf = (list: { id: string }[]) => {
    const ids = new Set(list.map((item) => item.id));
    assert.equal(ids.size, list.length);
    return ids;
  };
  idsOf(experiences);
  idsOf(moves);
  const goalIds = idsOf(goals);
  const areaIds = idsOf(areas);
  const classIds = idsOf(classes);

  for (const experience of experiences) {
    assert.ok(experience.areaIds.length > 0);
    assert.ok(experience.areaIds.every((id) => areaIds.has(id) && id !== "depth"));
  }
  for (const move of moves) {
    assert.ok(move.areaIds.length > 0 && move.areaIds.every((id) => areaIds.has(id)));
    assert.ok(move.goalIds.length > 0 && move.goalIds.every((id) => goalIds.has(id)));
    assert.ok(move.classIds.every((id) => classIds.has(id)));
  }
});

test("grades, needs and dates use values the app understands", () => {
  const isDate = (text: string) =>
    /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text));
  for (const move of moves) {
    assert.ok(move.grades.length > 0);
    assert.ok(move.grades.every((g) => ["9", "10", "11", "12"].includes(g)));
    assert.ok(move.needs.every((n) => ["money", "rides", "time", "family"].includes(n)));
    assert.ok(move.deadline === null || isDate(move.deadline));
    assert.ok(isDate(move.lastChecked));
  }
});

test("every move has an insider line", () => {
  for (const { insider } of moves) {
    assert.ok(insider.rule.trim() && insider.whyNobodyTellsYou.trim());
  }
});
