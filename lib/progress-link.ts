import type { Content, Grade, PlanItem } from "./types.ts";

export type SavedChoices = {
  majorId: string;
  grade: Grade;
  experienceIds: string[];
  plan: PlanItem[];
  rejectedIds: string[];
};

const GRADES: Grade[] = ["9", "10", "11", "12"];

/** The part of the link after the #. Choice IDs only: no names, dates or typed text. */
export function makeProgressCode(choices: SavedChoices): string {
  const planIds = (status: PlanItem["status"]) =>
    choices.plan.filter((item) => item.status === status).map(({ id }) => id);
  return [
    `major=${choices.majorId}`,
    `grade=${choices.grade}`,
    `did=${choices.experienceIds.join(".")}`,
    `plan=${planIds("doing").join(".")}`,
    `done=${planIds("done").join(".")}`,
    `no=${choices.rejectedIds.join(".")}`,
    // Last on purpose: if it is missing, the link was cut off.
    "end=1",
  ].join("&");
}

export function isProgressCode(code: string): boolean {
  return code.startsWith("major=");
}

/** null when the link is damaged. IDs we don't recognize are left out. */
export function readProgressCode(
  code: string,
  content: Content,
  today: string,
): SavedChoices | null {
  const parts = new URLSearchParams(code);
  const major = content.majors.find(({ id }) => id === parts.get("major"));
  const grade = GRADES.find((g) => g === parts.get("grade"));
  if (!major || !grade || parts.get("end") !== "1") return null;

  const known = (key: string, list: { id: string }[]) => {
    const ids = new Set((parts.get(key) ?? "").split("."));
    return list.map(({ id }) => id).filter((id) => ids.has(id));
  };
  const done = known("done", content.resources);
  const doing = known("plan", content.resources).filter((id) => !done.includes(id));
  const planned = [...doing, ...done];
  return {
    majorId: major.id,
    grade,
    experienceIds: known("did", content.experiences),
    plan: planned.map((id) => ({
      id,
      status: done.includes(id) ? "done" : "doing",
      checkedOn: today,
    })),
    rejectedIds: known("no", content.resources).filter((id) => !planned.includes(id)),
  };
}
