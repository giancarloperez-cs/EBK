import type { AreaId, Content, Experience, Student } from "./types.ts";

/** Biggest gap first. */
export const AREAS: { id: AreaId; name: string }[] = [
  { id: "depth", name: "Depth in one thing" },
  { id: "show", name: "Something real to show" },
  { id: "help", name: "Helping others" },
  { id: "adult", name: "An adult who can vouch for you" },
];

export function joinNames(names: string[], word: "and" | "or" = "and"): string {
  if (names.length < 2) return names.join("");
  return `${names.slice(0, -1).join(", ")} ${word} ${names.at(-1)}`;
}

/** The things they tapped that count toward one area. */
function evidence(area: AreaId, student: Student, content: Content): Experience[] {
  const tapped = content.experiences.filter(({ id }) => student.experienceIds.includes(id));
  if (area === "depth") return tapped.filter(({ id }) => student.yearIds.includes(id));
  if (area === "adult") return tapped.filter(({ adult }) => adult !== null);
  return tapped.filter(({ areas }) => areas.includes(area));
}

export function missingAreas(student: Student, content: Content): AreaId[] {
  return AREAS.map(({ id }) => id).filter((id) => evidence(id, student, content).length === 0);
}

const MISSING: Record<AreaId, string> = {
  depth: "Nothing you tapped is marked 1+ year. Pick one thing you’d keep doing anyway.",
  show: "You need one finished thing people can look at, like a video, an app or a painting.",
  help: "Nothing you tapped shows this yet. Who near you could use a hand every week?",
  adult: "Think of a teacher, coach or boss who has seen you work.",
};

export type Standing = { id: AreaId; name: string; missing: boolean; text: string };

/** Where they stand, in words. Never a score. */
export function getStanding(student: Student, content: Content): Standing[] {
  return AREAS.map(({ id, name }) => {
    const found = evidence(id, student, content).slice(0, 2);
    const missing = found.length === 0;
    const labels = joinNames(found.map(({ label }) => `“${label}”`));
    const adults = joinNames([...new Set(found.map(({ adult }) => adult ?? ""))], "or");
    const text = missing
      ? MISSING[id]
      : {
          depth: `${labels} for a year or more.`,
          show: `You have ${labels} to point to. Keep a link or a photo ready.`,
          help: `From what you tapped: ${labels}`,
          adult: `Maybe ${adults}. We can’t know until you ask them.`,
        }[id];
    return { id, name, missing, text };
  });
}
