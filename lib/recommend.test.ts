import assert from "node:assert/strict";
import { test } from "node:test";
import {
  rankMoves,
  rankTracks,
  recommend,
  removeBlocked,
  removeDone,
  removeExpired,
  removeRejected,
  removeWrongGrade,
} from "./recommend.ts";
import type { Content, Move, Student } from "./types.ts";

const TODAY = "2027-01-10";

function makeMove(id: string, changes: Partial<Move> = {}): Move {
  return {
    id,
    trackId: "tech",
    title: id,
    why: "",
    firstStep: "",
    timeNeeded: "",
    grades: ["9", "10", "11", "12", "college"],
    needs: [],
    deadline: null,
    lastChecked: TODAY,
    ...changes,
  };
}

const ids = (moves: Move[]) => moves.map((move) => move.id);

const content: Content = {
  experiences: [
    { id: "helped", label: "Helped", trackIds: ["care"] },
    { id: "fixed", label: "Fixed", trackIds: ["tech"] },
    { id: "built", label: "Built", trackIds: ["tech"] },
  ],
  tracks: [
    { id: "care", name: "Care", description: "" },
    { id: "tech", name: "Tech", description: "" },
  ],
  moves: [
    makeMove("care-move", { trackId: "care" }),
    makeMove("tech-anytime"),
    makeMove("tech-soon", { deadline: "2027-02-01" }),
  ],
};

const student: Student = {
  grade: "11",
  barriers: [],
  experienceIds: ["helped", "fixed", "built"],
  doneIds: [],
  rejectedIds: [],
};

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
  const moves = [makeMove("young", { grades: ["9"] }), makeMove("older", { grades: ["11", "12"] })];
  assert.deepEqual(ids(removeWrongGrade(moves, "11")), ["older"]);
});

test("removeDone drops finished moves", () => {
  assert.deepEqual(ids(removeDone([makeMove("a"), makeMove("b")], ["a"])), ["b"]);
});

test("removeRejected drops moves marked not for me", () => {
  assert.deepEqual(ids(removeRejected([makeMove("a"), makeMove("b")], ["b"])), ["a"]);
});

test("removeBlocked drops a move if any one of its needs is a barrier", () => {
  const moves = [makeMove("trip", { needs: ["money", "rides"] }), makeMove("free")];
  assert.deepEqual(ids(removeBlocked(moves, ["rides"])), ["free"]);
  assert.deepEqual(ids(removeBlocked(moves, ["time"])), ["trip", "free"]);
});

test("rankTracks puts the track with the most taps first and says which taps", () => {
  const ranked = rankTracks(student.experienceIds, content);
  assert.deepEqual(ranked.map((r) => r.track.id), ["tech", "care"]);
  assert.deepEqual(ranked[0].experiences.map((e) => e.id), ["fixed", "built"]);
  assert.deepEqual(rankTracks([], content), []);
});

test("rankMoves goes by track, then soonest deadline, then no deadline", () => {
  const ranked = rankMoves(content.moves, rankTracks(student.experienceIds, content));
  assert.deepEqual(ids(ranked), ["tech-soon", "tech-anytime", "care-move"]);
});

test("recommend returns the top move with a reason", () => {
  const result = recommend(student, content, TODAY);
  assert.equal(result?.move.id, "tech-soon");
  assert.equal(result?.reason, "You tapped “Fixed”, “Built”. That points to “Tech”.");
});

test("recommend applies every filter", () => {
  const cases: [Partial<Move>, Partial<Student>][] = [
    [{ deadline: "2027-01-09" }, {}],
    [{ grades: ["9"] }, {}],
    [{}, { doneIds: ["only"] }],
    [{}, { rejectedIds: ["only"] }],
    [{ needs: ["money"] }, { barriers: ["money"] }],
  ];
  for (const [moveChanges, studentChanges] of cases) {
    const oneMove = { ...content, moves: [makeMove("only", moveChanges)] };
    assert.equal(recommend({ ...student, ...studentChanges }, oneMove, TODAY), null);
  }
});
