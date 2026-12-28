import type { PlanItem } from "./types.ts";

export type CheckInAnswer = "still" | "done" | "dropped";

export function addToPlan(plan: PlanItem[], id: string, today: string): PlanItem[] {
  if (plan.some((item) => item.id === id)) return plan;
  return [...plan, { id, status: "doing", checkedOn: today }];
}

/** The one thing to ask about: whatever we haven't heard about for longest. */
export function nextCheckIn(
  plan: PlanItem[],
  lastCheckIn: string | null,
  today: string,
): PlanItem | null {
  if (lastCheckIn === today) return null;
  const waiting = plan.filter((item) => item.status === "doing" && item.checkedOn < today);
  waiting.sort((a, b) => a.checkedOn.localeCompare(b.checkedOn));
  return waiting[0] ?? null;
}

/** Dropped things leave the plan and go back to the list of possible moves. */
export function answerCheckIn(
  plan: PlanItem[],
  id: string,
  answer: CheckInAnswer,
  today: string,
): PlanItem[] {
  if (answer === "dropped") return plan.filter((item) => item.id !== id);
  const status = answer === "done" ? "done" : "doing";
  return plan.map((item) => (item.id === id ? { ...item, status, checkedOn: today } : item));
}
