import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import type { Content } from "./types.ts";

const content: Content = JSON.parse(
  readFileSync(new URL("../data/content.json", import.meta.url), "utf8"),
);
const { majors, schoolTypes, blockers, experiences, insiderLines, moves } = content;
const isDate = (text: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text));

test("every ID is unique, safe for a link, and every reference is real", () => {
  const idsOf = (list: { id: string }[]) => {
    const ids = new Set(list.map((item) => item.id));
    assert.equal(ids.size, list.length);
    for (const id of ids) assert.match(id, /^[a-z0-9-]+$/);
    return ids;
  };
  const known = {
    majorIds: idsOf(majors),
    schoolTypeIds: idsOf(schoolTypes),
    experienceIds: idsOf(experiences),
    blockedBy: idsOf(blockers),
    moveIds: idsOf(moves),
  };
  idsOf(insiderLines);
  const check = (item: { id: string }, key: keyof typeof known, ids: string[]) =>
    assert.ok(ids.every((id) => known[key].has(id)), `${item.id} ${key}`);
  for (const move of moves) {
    check(move, "majorIds", move.majorIds);
    check(move, "schoolTypeIds", move.schoolTypeIds);
    check(move, "experienceIds", move.experienceIds);
    check(move, "blockedBy", move.blockedBy);
  }
  for (const line of insiderLines) {
    check(line, "schoolTypeIds", line.schoolTypeIds);
    check(line, "experienceIds", line.experienceIds);
    check(line, "moveIds", line.moveIds);
  }
});

test("every move has steps, pros, cons, an official link and usable dates", () => {
  for (const m of moves) {
    assert.ok(m.firstStep && m.smallerStep && m.costShort, m.id);
    assert.ok(m.pros.length > 0 && m.cons.length > 0 && m.grades.length > 0, m.id);
    assert.ok(m.url.startsWith("https://"), m.id);
    assert.ok(m.opensOn === null || isDate(m.opensOn), m.id);
    assert.ok(m.closesOn === null || isDate(m.closesOn), m.id);
    assert.ok(m.closesTime === null || (m.closesOn && /^\d{2}:\d{2}$/.test(m.closesTime)), m.id);
    assert.ok(m.datesPosted || m.ask, `${m.id} needs something to ask them`);
    assert.ok(isDate(m.lastChecked), m.id);
  }
});

test("real insider lines have a source and a date, and placeholders say SAMPLE", () => {
  for (const line of insiderLines) {
    assert.ok(line.text.includes(line.mark), line.id);
    if (line.sample) assert.match(line.text, /^SAMPLE/);
    else {
      assert.ok(line.sourceUrl?.startsWith("https://") && line.sourceName, line.id);
      assert.ok(line.dateChecked && isDate(line.dateChecked), line.id);
    }
  }
});
