import type { Content, Grade, PlanItem, PlanStatus, Student } from "./types.ts";

export type SavedChoices = Student & { plan: PlanItem[]; rejectedIds: string[] };

const GRADES: Grade[] = ["9", "10", "11", "12"];

/** The part of the link after the #. Choice IDs only: no names, dates or typed text. */
export function makeProgressCode(choices: SavedChoices): string {
  const planIds = (status: PlanStatus) =>
    choices.plan.filter((item) => item.status === status).map(({ id }) => id);
  const list = (key: string, ids: string[]) => `${key}=${ids.join(".")}`;
  return [
    `major=${choices.majorId}`,
    `grade=${choices.grade}`,
    list("school", choices.schoolTypeIds),
    list("did", choices.experienceIds),
    list("year", choices.yearIds),
    list("cant", choices.blockerIds),
    list("todo", planIds("todo")),
    list("doing", planIds("doing")),
    list("done", planIds("done")),
    list("no", choices.rejectedIds),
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
  const experienceIds = known("did", content.experiences);
  // A move can only be in one place, so later lists win.
  const status = new Map<string, PlanStatus>();
  for (const key of ["todo", "doing", "done"] as const) {
    for (const id of known(key, content.moves)) status.set(id, key);
  }
  return {
    majorId: major.id,
    grade,
    schoolTypeIds: known("school", content.schoolTypes),
    experienceIds,
    yearIds: known("year", content.experiences).filter((id) => experienceIds.includes(id)),
    blockerIds: known("cant", content.blockers),
    plan: [...status].map(([id, value]) => ({ id, status: value, checkedOn: today })),
    rejectedIds: known("no", content.moves).filter((id) => !status.has(id)),
  };
}
