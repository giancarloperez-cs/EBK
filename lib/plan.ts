import type { PlanItem, PlanStatus } from "./types.ts";

export function addToPlan(plan: PlanItem[], id: string, today: string): PlanItem[] {
  if (plan.some((item) => item.id === id)) return plan;
  return [...plan, { id, status: "todo", checkedOn: today }];
}

export function setStatus(
  plan: PlanItem[],
  id: string,
  status: PlanStatus,
  today: string,
): PlanItem[] {
  return plan.map((item) => (item.id === id ? { ...item, status, checkedOn: today } : item));
}

export const removeFromPlan = (plan: PlanItem[], id: string) =>
  plan.filter((item) => item.id !== id);

/** The one thing to ask about: whatever we haven't heard about for longest. */
export function nextCheckIn(
  plan: PlanItem[],
  lastCheckIn: string | null,
  today: string,
): PlanItem | null {
  if (lastCheckIn === today) return null;
  const waiting = plan.filter((item) => item.status !== "done" && item.checkedOn < today);
  waiting.sort((a, b) => a.checkedOn.localeCompare(b.checkedOn));
  return waiting[0] ?? null;
}
