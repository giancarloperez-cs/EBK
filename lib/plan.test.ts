import assert from "node:assert/strict";
import { test } from "node:test";
import { addToPlan, nextCheckIn, removeFromPlan, setStatus } from "./plan.ts";
import type { PlanItem } from "./types.ts";

const TODAY = "2027-01-10";
const plan: PlanItem[] = [
  { id: "newer", status: "doing", checkedOn: "2027-01-08" },
  { id: "older", status: "todo", checkedOn: "2027-01-02" },
  { id: "finished", status: "done", checkedOn: "2027-01-01" },
];

test("addToPlan adds a move to To do, once", () => {
  const once = addToPlan([], "a", TODAY);
  assert.deepEqual(once, [{ id: "a", status: "todo", checkedOn: TODAY }]);
  assert.deepEqual(addToPlan(once, "a", TODAY), once);
});

test("setStatus and removeFromPlan change only that move", () => {
  const next = setStatus(plan, "older", "doing", TODAY);
  assert.deepEqual(next[1], { id: "older", status: "doing", checkedOn: TODAY });
  assert.deepEqual(next[0], plan[0]);
  assert.deepEqual(removeFromPlan(plan, "older").map(({ id }) => id), ["newer", "finished"]);
});

test("nextCheckIn asks about the oldest open move, once a day, never the same day", () => {
  assert.equal(nextCheckIn(plan, null, TODAY)?.id, "older");
  assert.equal(nextCheckIn(plan, TODAY, TODAY), null);
  assert.equal(nextCheckIn(addToPlan([], "a", TODAY), null, TODAY), null);
});
