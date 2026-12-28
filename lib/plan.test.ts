import assert from "node:assert/strict";
import { test } from "node:test";
import { addToPlan, answerCheckIn, nextCheckIn } from "./plan.ts";
import type { PlanItem } from "./types.ts";

const TODAY = "2027-01-10";
const plan: PlanItem[] = [
  { id: "newer", status: "doing", checkedOn: "2027-01-08" },
  { id: "older", status: "doing", checkedOn: "2027-01-02" },
  { id: "finished", status: "done", checkedOn: "2027-01-01" },
];

test("addToPlan adds something once", () => {
  const once = addToPlan([], "a", TODAY);
  assert.deepEqual(once, [{ id: "a", status: "doing", checkedOn: TODAY }]);
  assert.deepEqual(addToPlan(once, "a", TODAY), once);
});

test("nextCheckIn asks about the oldest open thing, once a day, never the same day", () => {
  assert.equal(nextCheckIn(plan, null, TODAY)?.id, "older");
  assert.equal(nextCheckIn(plan, TODAY, TODAY), null);
  assert.equal(nextCheckIn(addToPlan([], "a", TODAY), null, TODAY), null);
});

test("answerCheckIn keeps, finishes or drops it", () => {
  const find = (list: PlanItem[]) => list.find((item) => item.id === "older");
  assert.deepEqual(find(answerCheckIn(plan, "older", "still", TODAY)), {
    id: "older",
    status: "doing",
    checkedOn: TODAY,
  });
  assert.equal(find(answerCheckIn(plan, "older", "done", TODAY))?.status, "done");
  assert.equal(find(answerCheckIn(plan, "older", "dropped", TODAY)), undefined);
});
