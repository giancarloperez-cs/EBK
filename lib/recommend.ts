import { joinNames, missingAreas } from "./areas.ts";
import { dayOf, isClosed } from "./time.ts";
import type { AreaId, Content, Grade, InsiderLine, Move, Student } from "./types.ts";

const overlaps = (a: string[], b: string[]) => a.some((item) => b.includes(item));

// --- Step 1: remove what they can't do. Each rule answers one question. ---

export const isWrongGrade = (move: Move, grade: Grade) => !move.grades.includes(grade);

/** "Not sure yet" keeps everything. So does a move that suits any college. */
export function isWrongSchoolType(schoolTypeIds: string[], student: Student): boolean {
  if (schoolTypeIds.length === 0 || student.schoolTypeIds.length === 0) return false;
  if (student.schoolTypeIds.includes("not-sure")) return false;
  return !overlaps(schoolTypeIds, student.schoolTypeIds);
}

export const isBlocked = (move: Move, blockerIds: string[]) => overlaps(move.blockedBy, blockerIds);

/** usedIds are the moves already in their plan, done, or marked "Not for me". */
export function removeMoves(moves: Move[], student: Student, usedIds: string[], now: string) {
  return moves.filter(
    (move) =>
      move.confirmed &&
      !isClosed(move, now) &&
      !isWrongGrade(move, student.grade) &&
      !isWrongSchoolType(move.schoolTypeIds, student) &&
      !isBlocked(move, student.blockerIds) &&
      !usedIds.includes(move.id),
  );
}

// --- Step 2: give points. Biggest gap counts most, then major, then what they do. ---

/** 3 if it helps with their biggest gap, 2 for another gap, 0 for none. */
export function gapPoints(move: Move, missing: AreaId[]): number {
  const helped = missing.findIndex((area) => move.builds[area]);
  if (helped === -1) return 0;
  return helped === 0 ? 3 : 2;
}

/** 2 if it matches, 1 if it suits any major or they aren't sure, 0 if it's about another one. */
export function majorPoints(move: Move, majorId: string): number {
  if (move.majorIds.includes(majorId)) return 2;
  return move.majorIds.length === 0 || majorId === "not-sure" ? 1 : 0;
}

export const didPoints = (move: Move, experienceIds: string[]) =>
  overlaps(move.experienceIds, experienceIds) ? 1 : 0;

// --- Step 3: say why, naming something they tapped. ---

export function getReason(move: Move, student: Student, content: Content): string {
  const nameOf = (id: string) => content.majors.find((major) => major.id === id)?.name ?? id;
  const about = joinNames(move.majorIds.map((id) => nameOf(id).toLowerCase()));
  const did = content.experiences.find(
    ({ id }) => student.experienceIds.includes(id) && move.experienceIds.includes(id),
  );
  const fitsMajor = move.majorIds.includes(student.majorId);
  const otherMajor = majorPoints(move, student.majorId) === 0;
  const parts: string[] = [];

  if (did) parts.push(`You tapped “${did.label}.” This builds on it.`);
  if (fitsMajor) parts.push(`You picked ${nameOf(student.majorId)}, and that’s what this is about.`);
  else if (otherMajor) {
    parts.push(`You picked ${nameOf(student.majorId)}. This is about ${about}, so it’s a stretch.`);
  } else if (move.majorIds.length > 0) {
    parts.push(`You picked “${nameOf(student.majorId)}.” This is a way to try ${about}.`);
  }
  if (parts.length === 0) {
    const grades = joinNames(move.grades.map((grade) => `${grade}th`));
    parts.push(
      move.grades.length < 4
        ? `You picked ${student.grade}th grade. Only ${grades} graders can apply.`
        : `You picked ${student.grade}th grade, and you can do this now.`,
    );
  }
  const gap = missingAreas(student, content).find((area) => move.builds[area]);
  if (gap) parts.push(`It gets you ${move.builds[gap]}.`);
  return parts.join(" ");
}

// --- Putting it together ---

export type RankedMove = { move: Move; points: number; reason: string };

/** Points run from 0 to 6. Moves in the same group fit about equally. */
export function fitGroup(points: number): "strong" | "fair" | "weak" {
  if (points >= 5) return "strong";
  return points >= 3 ? "fair" : "weak";
}

const GROUP_ORDER = ["strong", "fair", "weak"];

/** Best group first. Inside a group, closing sooner goes first, then more points. */
export function rankMoves(moves: Move[], student: Student, content: Content): RankedMove[] {
  const missing = missingAreas(student, content);
  const closes = ({ move }: RankedMove) =>
    `${move.closesOn ?? "9999-12-31"}T${move.closesTime ?? "23:59"}`;
  return moves
    .map((move) => ({
      move,
      points:
        gapPoints(move, missing) +
        majorPoints(move, student.majorId) +
        didPoints(move, student.experienceIds),
      reason: getReason(move, student, content),
    }))
    .sort(
      (a, b) =>
        GROUP_ORDER.indexOf(fitGroup(a.points)) - GROUP_ORDER.indexOf(fitGroup(b.points)) ||
        closes(a).localeCompare(closes(b)) ||
        b.points - a.points,
    );
}

const DAY = 24 * 60 * 60 * 1000;

/** False when it opens more than 60 days from now, or we don't know when. */
export function canStartSoon({ opensOn, datesPosted }: Move, today: string): boolean {
  if (opensOn === null) return datesPosted;
  return Date.parse(opensOn) - Date.parse(today) <= 60 * DAY;
}

/**
 * The one move for "Start here": the highest one that costs nothing, isn't about
 * another major, opens soon, and isn't for a group we never asked about.
 */
export function pickStart(
  ranked: RankedMove[],
  student: Student,
  now: string,
): RankedMove | undefined {
  return (
    ranked.find(
      ({ move }) =>
        !move.costsMoney &&
        move.onlyFor === null &&
        majorPoints(move, student.majorId) > 0 &&
        canStartSoon(move, dayOf(now)),
    ) ?? ranked[0]
  );
}

// --- Insider lines ---

export type PickedLine = { line: InsiderLine; because: string };

/** Up to 3 lines for this student. Real ones first, then ones about what they do. */
export function pickLines(student: Student, content: Content, demo: boolean): PickedLine[] {
  const did = (line: InsiderLine) =>
    content.experiences.find(
      ({ id }) => line.experienceIds.includes(id) && student.experienceIds.includes(id),
    );
  const school = (line: InsiderLine) =>
    content.schoolTypes.find(
      ({ id }) => line.schoolTypeIds.includes(id) && student.schoolTypeIds.includes(id),
    );
  return content.insiderLines
    .filter(
      (line) =>
        (demo || !line.sample) &&
        (line.grades.length === 0 || line.grades.includes(student.grade)) &&
        !isWrongSchoolType(line.schoolTypeIds, student) &&
        (line.experienceIds.length === 0 || did(line) !== undefined),
    )
    .sort(
      (a, b) =>
        Number(a.sample) - Number(b.sample) ||
        Number(b.experienceIds.length > 0) - Number(a.experienceIds.length > 0),
    )
    .slice(0, 3)
    .map((line) => {
      const experience = did(line)?.label;
      const because = experience
        ? `You tapped “${experience}.”`
        : line.schoolTypeIds.length > 0
          ? `You picked ${school(line)?.name ?? "“Not sure yet”"}.`
          : `You picked ${student.grade}th grade.`;
      return { line, because };
    });
}
