import assert from "node:assert/strict";
import { test } from "node:test";
import {
  canStartSoon,
  experienceRule,
  getFit,
  gradeRule,
  limitedRule,
  majorRule,
  pickStart,
  rankResources,
  removeExpired,
} from "./fit.ts";
import type { Content, Resource, Student } from "./types.ts";

const TODAY = "2027-01-10";

function make(id: string, changes: Partial<Resource> = {}): Resource {
  return {
    id,
    type: "program",
    name: id,
    summary: "",
    firstStep: "",
    pros: [],
    cons: [],
    cost: "",
    isFree: true,
    timeNeeded: "",
    whoCanApply: "",
    limitedTo: null,
    grades: ["9", "10", "11", "12"],
    majorIds: [],
    experienceIds: [],
    opensOn: null,
    deadline: null,
    dateNote: null,
    url: "",
    insiderTip: null,
    lastChecked: TODAY,
    ...changes,
  };
}

const content: Content = {
  majors: [
    { id: "health", name: "Health" },
    { id: "cs", name: "Computer science" },
    { id: "not-sure", name: "Not sure yet" },
  ],
  experiences: [{ id: "built", label: "Built an app", group: "", searchWords: "" }],
  resources: [],
};
const student: Student = { majorId: "cs", grade: "11", experienceIds: ["built"] };

test("gradeRule: matches, any grade, or something to check", () => {
  assert.deepEqual(gradeRule(["11"], "11"), { reason: "Good timing for 11th graders." });
  assert.deepEqual(gradeRule(["9", "10", "11", "12"], "11"), {});
  assert.match(gradeRule(["11", "12"], "9").check ?? "", /11th, 12th/);
});

test("majorRule: matches, any major, not sure, or something to check", () => {
  const health = make("h", { majorIds: ["health"] });
  assert.ok(majorRule(health, "health", content).reason);
  assert.deepEqual(majorRule(make("any"), "health", content), {});
  assert.match(majorRule(health, "not-sure", content).reason ?? "", /try out health/);
  assert.match(majorRule(health, "cs", content).check ?? "", /health/);
  const both = make("b", { majorIds: ["health", "cs"] });
  assert.match(majorRule(both, "not-sure", content).reason ?? "", /health and computer science/);
});

test("experienceRule names the experience it builds on", () => {
  const resource = make("a", { experienceIds: ["built"] });
  assert.match(experienceRule(resource, ["built"], content).reason ?? "", /Built an app/);
  assert.deepEqual(experienceRule(resource, [], content), {});
});

test("limitedRule says who it is for, and it is never called a good fit", () => {
  assert.ok(limitedRule("Girls").check);
  assert.deepEqual(limitedRule(null), {});
  const limited = make("a", { majorIds: ["cs"], limitedTo: "Girls" });
  assert.equal(getFit(limited, student, content).level, "Worth a look");
});

test("removeExpired drops past deadlines, keeps today, later and none", () => {
  const list = [
    make("past", { deadline: "2027-01-09" }),
    make("today", { deadline: TODAY }),
    make("later", { deadline: "2027-02-01" }),
    make("none"),
  ];
  assert.deepEqual(removeExpired(list, TODAY).map((r) => r.id), ["today", "later", "none"]);
});

test("rankResources sorts by fit, reasons, cost, deadline, and never hides a poor match", () => {
  const list = [
    make("wrong-grade", { grades: ["9"] }),
    make("general"),
    make("major-paid", { majorIds: ["cs"], isFree: false, deadline: "2027-01-11" }),
    make("major-later", { majorIds: ["cs"], deadline: "2027-03-01" }),
    make("major-soon", { majorIds: ["cs"], deadline: "2027-02-01" }),
    make("two-reasons", { majorIds: ["cs"], experienceIds: ["built"] }),
  ];
  assert.deepEqual(rankResources(list, student, content).map((r) => r.resource.id), [
    "two-reasons",
    "major-soon",
    "major-later",
    "major-paid",
    "general",
    "wrong-grade",
  ]);
});

test("pickStart prefers a free move that fits, then falls back to the first", () => {
  const paid = make("paid", { majorIds: ["cs"], isFree: false });
  const wrongGrade = make("free-wrong-grade", { grades: ["9"] });
  const later = make("later", { majorIds: ["cs"], opensOn: "2027-08-03" });
  const pick = (list: Resource[]) => pickStart(rankResources(list, student, content), TODAY)?.resource.id;
  assert.equal(pick([paid, make("free"), wrongGrade]), "free");
  assert.equal(pick([later, make("free")]), "free");
  assert.equal(pick([paid, wrongGrade]), "paid");
  assert.equal(pick([]), undefined);
});

test("canStartSoon allows no opening date and up to 60 days away", () => {
  assert.ok(canStartSoon(make("any-time"), TODAY));
  assert.ok(canStartSoon(make("day-60", { opensOn: "2027-03-11" }), TODAY));
  assert.ok(!canStartSoon(make("day-61", { opensOn: "2027-03-12" }), TODAY));
});
