import assert from "node:assert/strict";
import { test } from "node:test";
import { buildProfile } from "./profile.ts";
import {
  rankMoves,
  recommend,
  removeBlocked,
  removeDone,
  removeExpired,
  removeMissingClass,
  removeRejected,
  removeWithoutInsider,
  removeWrongGrade,
} from "./recommend.ts";
import { content, makeMove, student, TODAY } from "./test-helpers.ts";
import type { Move, Student } from "./types.ts";

const ids = (moves: Move[]) => moves.map((move) => move.id);
const a = makeMove("a");
const b = makeMove("b");

test("removeWithoutInsider drops moves missing either part", () => {
  const moves = [
    a,
    makeMove("no-rule", { insider: { rule: " ", whyNobodyTellsYou: "why" } }),
    makeMove("no-why", { insider: { rule: "rule", whyNobodyTellsYou: "" } }),
  ];
  assert.deepEqual(ids(removeWithoutInsider(moves)), ["a"]);
});

test("removeExpired drops past deadlines, keeps today, later and none", () => {
  const moves = [
    makeMove("yesterday", { deadline: "2027-01-09" }),
    makeMove("today", { deadline: TODAY }),
    makeMove("later", { deadline: "2027-02-01" }),
    makeMove("none"),
  ];
  assert.deepEqual(ids(removeExpired(moves, TODAY)), ["today", "later", "none"]);
});

test("removeWrongGrade keeps only moves for the student's grade", () => {
  const moves = [makeMove("young", { grades: ["9"] }), makeMove("older", { grades: ["11"] })];
  assert.deepEqual(ids(removeWrongGrade(moves, "11")), ["older"]);
});

test("removeMissingClass drops a move only after a no", () => {
  const moves = [makeMove("bio-move", { classIds: ["bio"] }), a];
  assert.deepEqual(ids(removeMissingClass(moves, { bio: false })), ["a"]);
  assert.deepEqual(ids(removeMissingClass(moves, { bio: true })), ["bio-move", "a"]);
  assert.deepEqual(ids(removeMissingClass(moves, {})), ["bio-move", "a"]);
});

test("removeDone drops finished moves", () => {
  assert.deepEqual(ids(removeDone([a, b], ["a"])), ["b"]);
});

test("removeRejected drops moves marked not for me", () => {
  assert.deepEqual(ids(removeRejected([a, b], ["b"])), ["a"]);
});

test("removeBlocked drops a move after a no to any one need", () => {
  const moves = [makeMove("trip", { needs: ["money", "rides"] }), a];
  assert.deepEqual(ids(removeBlocked(moves, { money: true, rides: false })), ["a"]);
  assert.deepEqual(ids(removeBlocked(moves, { money: true })), ["trip", "a"]);
});

test("rankMoves goes by biggest gap, then goal, then soonest deadline", () => {
  const moves = [
    makeMove("small-gap", { areaIds: ["show"] }),
    makeMove("other-goal", { areaIds: ["adult"], goalIds: ["cs"] }),
    makeMove("anytime", { areaIds: ["adult"] }),
    makeMove("soon", { areaIds: ["adult"], deadline: "2027-02-01" }),
  ];
  const profile = buildProfile({ ...student, experienceIds: ["built"] }, content);
  assert.deepEqual(ids(rankMoves(moves, profile, "health", content.areas)), [
    "soon",
    "anytime",
    "other-goal",
    "small-gap",
  ]);
});

test("recommend returns the move for the biggest gap, with a reason", () => {
  const result = recommend(
    { ...student, experienceIds: ["built", "tutored"] },
    content,
    TODAY,
  );
  assert.ok(result.kind === "move");
  assert.equal(result.move.id, "adult-move");
  assert.match(result.reason, /“Adult” is at “Not yet”/);
});

test("recommend asks only about what the top move needs", () => {
  const picky = makeMove("picky", { needs: ["rides"], classIds: ["bio"] });
  const ask = (changes: Partial<Student>, moves = [picky, a]) =>
    recommend({ ...student, ...changes }, { ...content, moves }, TODAY);

  assert.deepEqual(ask({}, [a, picky]).kind, "move");
  assert.deepEqual(ask({}), { kind: "ask-class", classId: "bio" });
  assert.deepEqual(ask({ classAnswers: { bio: true } }), { kind: "ask-need", need: "rides" });

  const yes = ask({ classAnswers: { bio: true }, needAnswers: { rides: true } });
  assert.ok(yes.kind === "move" && yes.move.id === "picky");
  const no = ask({ classAnswers: { bio: false } });
  assert.ok(no.kind === "move" && no.move.id === "a");
});

test("recommend applies every filter", () => {
  const cases: [Partial<Move>, Partial<Student>][] = [
    [{ insider: { rule: "", whyNobodyTellsYou: "" } }, {}],
    [{ deadline: "2027-01-09" }, {}],
    [{ grades: ["9"] }, {}],
    [{ classIds: ["bio"] }, { classAnswers: { bio: false } }],
    [{}, { doneIds: ["only"] }],
    [{}, { rejectedIds: ["only"] }],
    [{ needs: ["money"] }, { needAnswers: { money: false } }],
  ];
  for (const [moveChanges, studentChanges] of cases) {
    const oneMove = { ...content, moves: [makeMove("only", moveChanges)] };
    const result = recommend({ ...student, ...studentChanges }, oneMove, TODAY);
    assert.equal(result.kind, "none");
  }
});
