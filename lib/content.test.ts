import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import type { Content } from "./types.ts";

const content: Content = JSON.parse(
  readFileSync(new URL("../data/content.json", import.meta.url), "utf8"),
);
const { majors, experiences, resources } = content;

test("every ID is unique and every link points to something real", () => {
  const idsOf = (list: { id: string }[]) => {
    const ids = new Set(list.map((item) => item.id));
    assert.equal(ids.size, list.length);
    return ids;
  };
  idsOf(resources);
  const majorIds = idsOf(majors);
  const experienceIds = idsOf(experiences);
  for (const resource of resources) {
    assert.ok(resource.majorIds.every((id) => majorIds.has(id)), resource.id);
    assert.ok(resource.experienceIds.every((id) => experienceIds.has(id)), resource.id);
  }
});

test("every resource has pros, cons, an official link and usable dates", () => {
  const isDate = (text: string) =>
    /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text));
  const types = ["program", "scholarship", "class", "money", "self-study"];
  for (const r of resources) {
    assert.ok(types.includes(r.type), r.id);
    assert.ok(r.pros.length > 0 && r.cons.length > 0, r.id);
    assert.ok(r.url.startsWith("https://"), r.id);
    assert.ok(r.grades.length > 0 && r.grades.every((g) => ["9", "10", "11", "12"].includes(g)), r.id);
    assert.ok(r.opensOn === null || isDate(r.opensOn), r.id);
    assert.ok(r.deadline === null || isDate(r.deadline), r.id);
    assert.ok(r.deadline || r.dateNote || r.opensOn, `${r.id} says nothing about dates`);
    assert.ok(isDate(r.lastChecked), r.id);
  }
});
