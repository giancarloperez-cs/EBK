import type { Content, Grade, Resource, Student } from "./types.ts";

export type FitLevel = "Good fit" | "Worth a look" | "Check first";
export type Fit = {
  level: FitLevel;
  /** Why it suits this student. */
  reasons: string[];
  /** What to check before going for it. */
  checks: string[];
};
export type RankedResource = { resource: Resource; fit: Fit };

type Note = { reason?: string; check?: string };

/** Turns ["a", "b", "c"] into "a, b and c". */
function listNames(names: string[]): string {
  return new Intl.ListFormat("en-GB", { type: "conjunction" }).format(names);
}

// --- Rules: each one looks at a single thing. None of them hides a resource. ---

export function gradeRule(grades: Grade[], grade: Grade): Note {
  const names = grades.map((g) => `${g}th`).join(", ");
  if (!grades.includes(grade)) return { check: `Meant for ${names} graders right now.` };
  return grades.length < 4 ? { reason: `Good timing for ${grade}th graders.` } : {};
}

export function majorRule(resource: Resource, majorId: string, content: Content): Note {
  if (resource.majorIds.length === 0) return {};
  const names = listNames(
    content.majors
      .filter(({ id }) => resource.majorIds.includes(id))
      .map(({ name }) => name.toLowerCase()),
  );
  if (majorId === "not-sure") return { reason: `A way to try out ${names}.` };
  if (resource.majorIds.includes(majorId)) return { reason: `Matches your major.` };
  return { check: `Built around ${names}, not your major.` };
}

export function experienceRule(resource: Resource, experienceIds: string[], content: Content): Note {
  const match = content.experiences.find(
    ({ id }) => experienceIds.includes(id) && resource.experienceIds.includes(id),
  );
  return match ? { reason: `Builds on “${match.label}”.` } : {};
}

/** We don't ask about this, so we say it instead of guessing. */
export function limitedRule(limitedTo: string | null): Note {
  return limitedTo ? { check: `For: ${limitedTo.toLowerCase()}.` } : {};
}

// --- Putting it together ---

export function getFit(resource: Resource, student: Student, content: Content): Fit {
  const mismatches = [
    gradeRule(resource.grades, student.grade),
    majorRule(resource, student.majorId, content),
  ];
  const limited = limitedRule(resource.limitedTo);
  const notes = [
    ...mismatches,
    experienceRule(resource, student.experienceIds, content),
    limited,
  ];
  const reasons = notes.flatMap(({ reason }) => reason ?? []);
  const checks = notes.flatMap(({ check }) => check ?? []);

  let level: FitLevel = "Worth a look";
  if (mismatches.some(({ check }) => check)) level = "Check first";
  else if (reasons.length > 0 && !limited.check) level = "Good fit";
  return { level, reasons, checks };
}

export function removeExpired(resources: Resource[], today: string): Resource[] {
  return resources.filter(({ deadline }) => deadline === null || deadline >= today);
}

const LEVEL_ORDER: FitLevel[] = ["Good fit", "Worth a look", "Check first"];

/** Best fit first, then most reasons, then free ones, then soonest deadline. */
export function rankResources(
  resources: Resource[],
  student: Student,
  content: Content,
): RankedResource[] {
  const deadline = ({ resource }: RankedResource) => resource.deadline ?? "9999-12-31";
  return resources
    .map((resource) => ({ resource, fit: getFit(resource, student, content) }))
    .sort(
      (a, b) =>
        LEVEL_ORDER.indexOf(a.fit.level) - LEVEL_ORDER.indexOf(b.fit.level) ||
        b.fit.reasons.length - a.fit.reasons.length ||
        Number(b.resource.isFree) - Number(a.resource.isFree) ||
        deadline(a).localeCompare(deadline(b)),
    );
}

const DAY = 24 * 60 * 60 * 1000;

/** False when it doesn't open for more than 60 days. */
export function canStartSoon({ opensOn }: Resource, today: string): boolean {
  return opensOn === null || Date.parse(opensOn) - Date.parse(today) <= 60 * DAY;
}

/** The one move to start with: the best free one that fits and can start soon, or else the first. */
export function pickStart(ranked: RankedResource[], today: string): RankedResource | undefined {
  return (
    ranked.find(
      ({ resource, fit }) =>
        resource.isFree && fit.level !== "Check first" && canStartSoon(resource, today),
    ) ?? ranked[0]
  );
}
