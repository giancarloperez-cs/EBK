import assert from "node:assert/strict";
import { test } from "node:test";
import { buildProfile } from "./profile.ts";
import { content } from "./test-helpers.ts";

const profile = (experienceIds: string[], longIds: string[] = [], doneIds: string[] = []) =>
  buildProfile({ experienceIds, longIds, doneIds }, content);

test("depth: many taps only start it, one thing for a year makes it strong", () => {
  assert.equal(profile([]).depth, "Not yet");
  assert.equal(profile(["built", "fixed", "tutored", "job"]).depth, "Started");
  assert.equal(profile(["built"], ["built"]).depth, "Strong");
  assert.equal(profile([], ["built"]).depth, "Not yet");
});

test("something to show: none, one, two", () => {
  assert.equal(profile(["job"]).show, "Not yet");
  assert.equal(profile(["built"]).show, "Started");
  assert.equal(profile(["built", "fixed"]).show, "Strong");
});

test("helping others: none, one, two", () => {
  assert.equal(profile(["job"]).helping, "Not yet");
  assert.equal(profile(["tutored"]).helping, "Started");
  assert.equal(profile(["tutored", "translated"]).helping, "Strong");
});

test("an adult to vouch: none, one, two", () => {
  assert.equal(profile(["built"]).adult, "Not yet");
  assert.equal(profile(["job"]).adult, "Started");
  assert.equal(profile(["job", "club"]).adult, "Strong");
});

test("Did it raises Not yet to Started, and never reaches Strong", () => {
  const all = content.moves.map((move) => move.id);
  assert.deepEqual(profile([], [], all), {
    depth: "Started",
    show: "Started",
    helping: "Started",
    adult: "Started",
  });
  assert.equal(profile(["built"], [], all).show, "Started");
  assert.equal(profile(["built", "fixed"], [], all).show, "Strong");
});
