import assert from "node:assert/strict";
import { test } from "node:test";
import {
  canStartSoon,
  didPoints,
  fitGroup,
  gapPoints,
  getReason,
  isBlocked,
  isWrongGrade,
  isWrongSchoolType,
  majorPoints,
  pickLines,
  pickStart,
  rankMoves,
  removeMoves,
} from "./recommend.ts";
import type { Content, Experience, InsiderLine, Move, Student } from "./types.ts";

const NOW = "2027-01-10T12:00";

function make(id: string, changes: Partial<Move> = {}): Move {
  return {
    id,
    type: "program",
    name: id,
    summary: "",
    firstStep: "",
    smallerStep: "",
    pros: [],
    cons: [],
    cost: "",
    costShort: "",
    costsMoney: false,
    timeNeeded: "",
    whoCanApply: "",
    onlyFor: null,
    ask: null,
    grades: ["9", "10", "11", "12"],
    schoolTypeIds: [],
    majorIds: [],
    experienceIds: [],
    builds: {},
    blockedBy: [],
    opensOn: null,
    closesOn: null,
    closesTime: null,
    datesPosted: true,
    dateNote: null,
    url: "",
    confirmed: true,
    lastChecked: "2027-01-10",
    ...changes,
  };
}

function line(id: string, changes: Partial<InsiderLine> = {}): InsiderLine {
  return {
    id,
    sample: false,
    text: id,
    mark: id,
    grades: [],
    schoolTypeIds: [],
    experienceIds: [],
    moveIds: [],
    sourceName: null,
    sourceUrl: null,
    dateChecked: null,
    ...changes,
  };
}

const experience = (id: string, label: string, changes: Partial<Experience> = {}): Experience => ({
  id,
  label,
  group: "",
  searchWords: "",
  areas: [],
  adult: null,
  ...changes,
});

const content: Content = {
  majors: [
    { id: "health", name: "Health" },
    { id: "cs", name: "Computer science" },
    { id: "not-sure", name: "Not sure yet" },
  ],
  schoolTypes: [
    { id: "uc", name: "UC" },
    { id: "private", name: "Private or Ivy" },
    { id: "not-sure", name: "Not sure yet" },
  ],
  blockers: [],
  insiderLines: [],
  experiences: [
    experience("built", "Built an app", { areas: ["show"] }),
    experience("job", "Worked a job", { adult: "your boss" }),
  ],
  moves: [],
};
const student: Student = {
  grade: "11",
  majorId: "cs",
  schoolTypeIds: ["uc"],
  experienceIds: ["built"],
  yearIds: [],
  blockerIds: [],
};
const ids = (list: { id: string }[]) => list.map(({ id }) => id);

test("isWrongGrade: only the listed grades can apply", () => {
  assert.ok(isWrongGrade(make("a", { grades: ["12"] }), "11"));
  assert.ok(!isWrongGrade(make("a", { grades: ["11", "12"] }), "11"));
});

test("isWrongSchoolType: must share one, unless either side is open", () => {
  assert.ok(isWrongSchoolType(["private"], student));
  assert.ok(!isWrongSchoolType(["private", "uc"], student));
  assert.ok(!isWrongSchoolType([], student));
  assert.ok(!isWrongSchoolType(["private"], { ...student, schoolTypeIds: ["not-sure"] }));
});

test("isBlocked: true when something they told us gets in the way", () => {
  assert.ok(isBlocked(make("a", { blockedBy: ["no-ride"] }), ["no-ride"]));
  assert.ok(!isBlocked(make("a", { blockedBy: ["no-ride"] }), []));
});

test("removeMoves drops every kind of move they can't do or already dealt with", () => {
  const list = [
    make("closed-yesterday", { closesOn: "2027-01-09" }),
    make("closed-this-morning", { closesOn: "2027-01-10", closesTime: "08:00" }),
    make("closes-tonight", { closesOn: "2027-01-10", closesTime: "17:00" }),
    make("closes-today-no-time", { closesOn: "2027-01-10" }),
    make("wrong-grade", { grades: ["9"] }),
    make("wrong-school", { schoolTypeIds: ["private"] }),
    make("blocked", { blockedBy: ["no-ride"] }),
    make("used"),
    make("unconfirmed", { confirmed: false }),
    make("group-we-did-not-ask-about", { onlyFor: "Girls" }),
  ];
  assert.deepEqual(ids(removeMoves(list, { ...student, blockerIds: ["no-ride"] }, ["used"], NOW)), [
    "closes-tonight",
    "closes-today-no-time",
    "group-we-did-not-ask-about",
  ]);
});

test("gapPoints: 3 for the biggest gap, 2 for another, 0 for none", () => {
  assert.equal(gapPoints(make("a", { builds: { depth: "x" } }), ["depth", "adult"]), 3);
  assert.equal(gapPoints(make("a", { builds: { adult: "x" } }), ["depth", "adult"]), 2);
  assert.equal(gapPoints(make("a", { builds: { show: "x" } }), ["depth", "adult"]), 0);
});

test("majorPoints: 2 for a match, 1 for open or not sure, 0 for another major", () => {
  assert.equal(majorPoints(make("a", { majorIds: ["cs"] }), "cs"), 2);
  assert.equal(majorPoints(make("a"), "cs"), 1);
  assert.equal(majorPoints(make("a", { majorIds: ["health"] }), "not-sure"), 1);
  assert.equal(majorPoints(make("a", { majorIds: ["health"] }), "cs"), 0);
});

test("didPoints: 1 when it builds on something they do", () => {
  assert.equal(didPoints(make("a", { experienceIds: ["built"] }), ["built"]), 1);
  assert.equal(didPoints(make("a"), ["built"]), 0);
});

test("getReason always names something they tapped", () => {
  const why = (changes: Partial<Move>, who = student) => getReason(make("a", changes), who, content);
  assert.match(why({ experienceIds: ["built"] }), /You tapped “Built an app\.”/);
  assert.match(why({ majorIds: ["cs"] }), /You picked Computer science/);
  assert.match(why({ majorIds: ["health"] }), /about health, so it’s a stretch/);
  assert.match(why({ majorIds: ["health"] }, { ...student, majorId: "not-sure" }), /try health/);
  assert.match(why({ grades: ["10", "11"] }), /You picked 11th grade\. Only 10th and 11th graders can apply/);
  assert.match(why({}), /You picked 11th grade/);
  assert.match(why({ builds: { adult: "a mentor" } }), /It gets you a mentor\.$/);
});

test("fitGroup sorts 0 to 6 points into three groups", () => {
  assert.deepEqual([0, 2, 3, 4, 5, 6].map(fitGroup), ["weak", "weak", "fair", "fair", "strong", "strong"]);
});

test("rankMoves goes by fit group, then whichever closes sooner, then points", () => {
  const list = [
    make("weak-soonest", { closesOn: "2027-01-11" }),
    make("strong-later", { builds: { depth: "x" }, majorIds: ["cs"], closesOn: "2027-02-01" }),
    make("strong-no-date", { builds: { depth: "x" }, majorIds: ["cs"] }),
    make("fair-5pm", { builds: { adult: "x" }, closesOn: "2027-01-15", closesTime: "17:00" }),
    make("fair-8am", { builds: { adult: "x" }, closesOn: "2027-01-15", closesTime: "08:00" }),
    make("weak-other-major", { majorIds: ["health"] }),
    make("weak-any-major"),
  ];
  assert.deepEqual(ids(rankMoves(list, student, content).map(({ move }) => move)), [
    "strong-later",
    "strong-no-date",
    "fair-8am",
    "fair-5pm",
    "weak-soonest",
    "weak-any-major",
    "weak-other-major",
  ]);
});

test("canStartSoon allows no opening date and up to 60 days away", () => {
  assert.ok(canStartSoon(make("a"), "2027-01-10"));
  assert.ok(canStartSoon(make("a", { opensOn: "2027-03-11" }), "2027-01-10"));
  assert.ok(!canStartSoon(make("a", { opensOn: "2027-03-12" }), "2027-01-10"));
  assert.ok(!canStartSoon(make("a", { datesPosted: false }), "2027-01-10"));
});

test("pickStart skips paid, far-off, other-major and limited moves", () => {
  const list = [
    make("paid", { majorIds: ["cs"], experienceIds: ["built"], costsMoney: true }),
    make("far-off", { majorIds: ["cs"], experienceIds: ["built"], opensOn: "2027-08-03" }),
    make("girls", { majorIds: ["cs"], experienceIds: ["built"], onlyFor: "Girls" }),
    make("health", { majorIds: ["health"], builds: { depth: "x" } }),
    make("open"),
  ];
  const pick = (moves: Move[]) =>
    pickStart(rankMoves(moves, student, content), student, NOW)?.move.id;
  assert.equal(pick(list), "open");
  assert.equal(pick(list.slice(0, 1)), "paid");
  assert.equal(pick([]), undefined);
});

test("pickLines keeps lines for this student, says why, and hides SAMPLE ones", () => {
  const lines = [
    line("sample", { sample: true }),
    line("uc", { schoolTypeIds: ["uc"] }),
    line("built", { experienceIds: ["built"] }),
    line("job", { experienceIds: ["job"] }),
    line("private", { schoolTypeIds: ["private"] }),
    line("ninth", { grades: ["9"] }),
  ];
  const pick = (demo: boolean) => pickLines(student, { ...content, insiderLines: lines }, demo);
  assert.deepEqual(pick(false).map((p) => [p.line.id, p.because]), [
    ["built", "You tapped “Built an app.”"],
    ["uc", "You picked UC."],
  ]);
  assert.deepEqual(pick(true).map((p) => p.line.id), ["built", "uc", "sample"]);
});
