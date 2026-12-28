import type { Barrier, Content, Grade, Move, Student, Track, Experience } from "./types.ts";

export type RankedTrack = { track: Track; experiences: Experience[] };
export type Recommendation = { move: Move; track: Track; reason: string };

const MAX_TRACKS = 3;

// --- Filters: each one removes moves for a single reason. ---

/** Dates are YYYY-MM-DD, so comparing them as text also compares them in time. */
export function removeExpired(moves: Move[], today: string): Move[] {
  return moves.filter((move) => move.deadline === null || move.deadline >= today);
}

export function removeWrongGrade(moves: Move[], grade: Grade): Move[] {
  return moves.filter((move) => move.grades.includes(grade));
}

export function removeDone(moves: Move[], doneIds: string[]): Move[] {
  return moves.filter((move) => !doneIds.includes(move.id));
}

export function removeRejected(moves: Move[], rejectedIds: string[]): Move[] {
  return moves.filter((move) => !rejectedIds.includes(move.id));
}

/** A move is blocked if it needs anything that gets in the student's way. */
export function removeBlocked(moves: Move[], barriers: Barrier[]): Move[] {
  return moves.filter((move) => !move.needs.some((need) => barriers.includes(need)));
}

// --- Ranking ---

/** Tracks with the most tapped experiences come first. Ties keep content order. */
export function rankTracks(experienceIds: string[], content: Content): RankedTrack[] {
  const tapped = content.experiences.filter((e) => experienceIds.includes(e.id));
  return content.tracks
    .map((track) => ({
      track,
      experiences: tapped.filter((e) => e.trackIds.includes(track.id)),
    }))
    .filter((ranked) => ranked.experiences.length > 0)
    .sort((a, b) => b.experiences.length - a.experiences.length)
    .slice(0, MAX_TRACKS);
}

/** Soonest deadline first. Moves with no deadline go last. */
function byDeadline(a: Move, b: Move): number {
  if (a.deadline === b.deadline) return 0;
  if (a.deadline === null) return 1;
  if (b.deadline === null) return -1;
  return a.deadline < b.deadline ? -1 : 1;
}

/** Goes track by track, best track first. Moves outside these tracks are left out. */
export function rankMoves(moves: Move[], rankedTracks: RankedTrack[]): Move[] {
  return rankedTracks.flatMap(({ track }) =>
    moves.filter((move) => move.trackId === track.id).sort(byDeadline),
  );
}

export function explain({ track, experiences }: RankedTrack): string {
  const labels = experiences.map((e) => `“${e.label}”`).join(", ");
  return `You tapped ${labels}. That points to “${track.name}”.`;
}

// --- Putting it together ---

/** The one next move for this student, or null if none are left. */
export function recommend(
  student: Student,
  content: Content,
  today: string,
): Recommendation | null {
  let moves = content.moves;
  moves = removeExpired(moves, today);
  moves = removeWrongGrade(moves, student.grade);
  moves = removeDone(moves, student.doneIds);
  moves = removeRejected(moves, student.rejectedIds);
  moves = removeBlocked(moves, student.barriers);

  const rankedTracks = rankTracks(student.experienceIds, content);
  const move = rankMoves(moves, rankedTracks)[0];
  const ranked = rankedTracks.find(({ track }) => track.id === move?.trackId);
  if (!move || !ranked) return null;

  return { move, track: ranked.track, reason: explain(ranked) };
}
