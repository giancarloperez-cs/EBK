import assert from "node:assert/strict";
import { test } from "node:test";
import { groupExperiences, searchExperiences } from "./search.ts";

const list = [
  { id: "kids", label: "Watched younger siblings", group: "Home", searchWords: "babysit brother", areas: [], adult: null },
  { id: "game", label: "Played on a gaming team", group: "Teams", searchWords: "esports", areas: [], adult: null },
  { id: "cook", label: "Cooked for my family", group: "Home", searchWords: "food", areas: [], adult: null },
];
const find = (query: string) => searchExperiences(list, query).map(({ id }) => id);

test("search finds labels and hidden words, in any case, from the first letters", () => {
  assert.deepEqual(find("GAM"), ["game"]);
  assert.deepEqual(find("babysit"), ["kids"]);
  assert.deepEqual(find("family cook"), ["cook"]);
});

test("search shows everything when empty and nothing when there is no match", () => {
  assert.equal(find("  ").length, 3);
  assert.deepEqual(find("zebra"), []);
});

test("groupExperiences keeps each group together", () => {
  assert.deepEqual(
    groupExperiences(list).map(([name, items]) => [name, items.map(({ id }) => id)]),
    [["Home", ["kids", "cook"]], ["Teams", ["game"]]],
  );
});
