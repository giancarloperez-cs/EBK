import { buildProfile, type Profile } from "./profile.ts";
import type { Answers, Area, Content, Grade, Level, Move, Need, Student } from "./types.ts";

export type Recommendation =
  | { kind: "move"; move: Move; area: Area; reason: string }
  | { kind: "ask-need"; need: Need }
  | { kind: "ask-class"; classId: string }
  | { kind: "none" };

// --- Filters: each one removes moves for a single reason. ---

export function removeWithoutInsider(moves: Move[]): Move[] {
  return moves.filter(
    ({ insider }) => insider?.rule?.trim() && insider?.whyNobodyTellsYou?.trim(),
  );
}

/** Dates are YYYY-MM-DD, so comparing them as text also compares them in time. */
export function removeExpired(moves: Move[], today: string): Move[] {
  return moves.filter((move) => move.deadline === null || move.deadline >= today);
}

export function removeWrongGrade(moves: Move[], grade: Grade): Move[] {
  return moves.filter((move) => move.grades.includes(grade));
}

/** Removes a move if the student said no to a class it needs. */
export function removeMissingClass(moves: Move[], classAnswers: Answers): Move[] {
  return moves.filter((move) => !move.classIds.some((id) => classAnswers[id] === false));
}

export function removeDone(moves: Move[], doneIds: string[]): Move[] {
  return moves.filter((move) => !doneIds.includes(move.id));
}

export function removeRejected(moves: Move[], rejectedIds: string[]): Move[] {
  return moves.filter((move) => !rejectedIds.includes(move.id));
}

/** Removes a move if the student said no to anything it needs. */
export function removeBlocked(moves: Move[], needAnswers: Answers): Move[] {
  return moves.filter((move) => !move.needs.some((need) => needAnswers[need] === false));
}

// --- Ranking ---

const LEVEL_ORDER: Level[] = ["Not yet", "Started", "Strong"];

/** The weakest area this move helps with. */
export function biggestGap(move: Move, profile: Profile, areas: Area[]): Area {
  const size = (area: Area) => LEVEL_ORDER.indexOf(profile[area.id]);
  return areas
    .filter((area) => move.areaIds.includes(area.id))
    .reduce((weakest, area) => (size(area) < size(weakest) ? area : weakest));
}

/** Biggest gap first, then moves for the student's goal, then soonest deadline. */
export function rankMoves(
  moves: Move[],
  profile: Profile,
  goalId: string,
  areas: Area[],
): Move[] {
  const gap = (move: Move) => LEVEL_ORDER.indexOf(profile[biggestGap(move, profile, areas).id]);
  const offGoal = (move: Move) => (move.goalIds.includes(goalId) ? 0 : 1);
  const deadline = (move: Move) => move.deadline ?? "9999-12-31";
  return [...moves].sort(
    (a, b) =>
      gap(a) - gap(b) || offGoal(a) - offGoal(b) || deadline(a).localeCompare(deadline(b)),
  );
}

export function explain(area: Area, level: Level): string {
  if (level === "Strong") {
    return `You’re already strong in “${area.name}”. This keeps it growing.`;
  }
  return `“${area.name}” is at “${level}” on your profile. This move helps you build it.`;
}

// --- Putting it together ---

/** The one next move, or the one question we need answered before showing it. */
export function recommend(student: Student, content: Content, today: string): Recommendation {
  let moves = content.moves;
  moves = removeWithoutInsider(moves);
  moves = removeExpired(moves, today);
  moves = removeWrongGrade(moves, student.grade);
  moves = removeMissingClass(moves, student.classAnswers);
  moves = removeDone(moves, student.doneIds);
  moves = removeRejected(moves, student.rejectedIds);
  moves = removeBlocked(moves, student.needAnswers);

  const profile = buildProfile(student, content);
  const move = rankMoves(moves, profile, student.goalId, content.areas)[0];
  if (!move) return { kind: "none" };

  const classId = move.classIds.find((id) => student.classAnswers[id] === undefined);
  if (classId) return { kind: "ask-class", classId };

  const need = move.needs.find((n) => student.needAnswers[n] === undefined);
  if (need) return { kind: "ask-need", need };

  const area = biggestGap(move, profile, content.areas);
  return { kind: "move", move, area, reason: explain(area, profile[area.id]) };
}
