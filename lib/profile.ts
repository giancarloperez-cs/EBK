import type { AreaId, Content, Level, Student } from "./types.ts";

export type Profile = Record<AreaId, Level>;
type Taps = Pick<Student, "experienceIds" | "longIds" | "doneIds">;

/** Trying something starts depth. Only a year or more of one thing makes it strong. */
export function depthLevel(experienceIds: string[], longIds: string[]): Level {
  if (experienceIds.some((id) => longIds.includes(id))) return "Strong";
  return experienceIds.length > 0 ? "Started" : "Not yet";
}

/** For the other three areas: one tap starts it, two or more make it strong. */
export function levelFromTaps(areaId: AreaId, experienceIds: string[], content: Content): Level {
  const count = content.experiences.filter(
    (e) => experienceIds.includes(e.id) && e.areaIds.includes(areaId),
  ).length;
  if (count >= 2) return "Strong";
  return count === 1 ? "Started" : "Not yet";
}

/** A finished move can start an area, but never makes it strong. */
export function raiseForDone(
  level: Level,
  areaId: AreaId,
  doneIds: string[],
  content: Content,
): Level {
  const helped = content.moves.some((m) => doneIds.includes(m.id) && m.areaIds.includes(areaId));
  return level === "Not yet" && helped ? "Started" : level;
}

export function buildProfile({ experienceIds, longIds, doneIds }: Taps, content: Content): Profile {
  const finish = (areaId: AreaId, level: Level) => raiseForDone(level, areaId, doneIds, content);
  const fromTaps = (areaId: AreaId) =>
    finish(areaId, levelFromTaps(areaId, experienceIds, content));
  return {
    depth: finish("depth", depthLevel(experienceIds, longIds)),
    show: fromTaps("show"),
    helping: fromTaps("helping"),
    adult: fromTaps("adult"),
  };
}
