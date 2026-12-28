import assert from "node:assert/strict";
import { test } from "node:test";
import { dateLine, formatTime, getNow, isClosed } from "./time.ts";
import type { Move } from "./types.ts";

const move = (changes: Partial<Move>) =>
  ({ opensOn: null, closesOn: null, closesTime: null, datesPosted: true, ...changes }) as Move;

test("getNow uses Los Angeles time wherever the device is", () => {
  assert.equal(getNow(new Date("2027-01-16T01:30:00Z")), "2027-01-15T17:30");
  assert.equal(getNow(new Date("2027-07-01T07:05:00Z")), "2027-07-01T00:05");
});

test("isClosed uses the closing time, or the end of the day without one", () => {
  const timed = move({ closesOn: "2027-01-15", closesTime: "17:00" });
  assert.ok(!isClosed(timed, "2027-01-15T17:00"));
  assert.ok(isClosed(timed, "2027-01-15T17:01"));
  assert.ok(!isClosed(move({ closesOn: "2027-01-15" }), "2027-01-15T23:59"));
  assert.ok(!isClosed(move({}), "2099-01-01T00:00"));
});

test("dateLine covers open, not open yet, no time, not posted, none and closed", () => {
  const line = (changes: Partial<Move>) => dateLine(move(changes), "2027-01-10T12:00");
  const closes = { closesOn: "2027-01-15", closesTime: "23:59" };
  assert.equal(line(closes), "Closes Jan 15, 11:59\u00a0p.m.");
  assert.equal(line({ ...closes, opensOn: "2027-01-11" }), "Opens Jan 11. Closes Jan 15, 11:59\u00a0p.m.");
  assert.equal(line({ ...closes, opensOn: "2027-01-10" }), "Closes Jan 15, 11:59\u00a0p.m.");
  assert.equal(line({ closesOn: "2027-01-21" }), "Closes Jan 21, check the time");
  assert.equal(line({ datesPosted: false }), "Dates not posted yet");
  assert.equal(line({ datesPosted: false, opensOn: "2027-02-17" }), "Opens Feb 17. Closing date not posted yet");
  assert.equal(line({}), "No set deadline");
  assert.equal(line({ closesOn: "2027-01-09" }), "Closed");
});

test("formatTime reads naturally", () => {
  assert.deepEqual(["08:00", "12:00", "00:30", "17:00"].map(formatTime), ["8\u00a0a.m.", "12\u00a0p.m.", "12:30\u00a0a.m.", "5\u00a0p.m."]);
});
