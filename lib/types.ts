export type Grade = "9" | "10" | "11" | "12";
export type MoveType = "program" | "scholarship" | "class" | "money" | "self-study";

/** The four things that strengthen an application. */
export type AreaId = "depth" | "show" | "help" | "adult";

export type Named = { id: string; name: string };
export type Blocker = { id: string; label: string };

export type Experience = {
  id: string;
  label: string;
  group: string;
  /** Other words a student might search for. Not shown. */
  searchWords: string;
  areas: AreaId[];
  /** An adult who probably saw them do it, like "your boss". */
  adult: string | null;
};

/** Empty lists mean "anyone". */
export type InsiderLine = {
  id: string;
  /** SAMPLE lines are placeholders. They only show in DEMO. */
  sample: boolean;
  text: string;
  /** The part of the text that gets highlighted. */
  mark: string;
  grades: Grade[];
  schoolTypeIds: string[];
  experienceIds: string[];
  moveIds: string[];
  sourceName: string | null;
  sourceUrl: string | null;
  dateChecked: string | null;
};

/** Dates are YYYY-MM-DD and times are HH:MM, both in Los Angeles time. */
export type Move = {
  id: string;
  type: MoveType;
  name: string;
  summary: string;
  firstStep: string;
  /** What to do when the first step feels like too much. */
  smallerStep: string;
  pros: string[];
  cons: string[];
  cost: string;
  costShort: string;
  costsMoney: boolean;
  timeNeeded: string;
  whoCanApply: string;
  /** A group we don't ask about, so we say who it's for. */
  onlyFor: string | null;
  /** What to ask them when the official page isn't clear. */
  ask: string | null;
  grades: Grade[];
  /** Empty lists mean "any". */
  schoolTypeIds: string[];
  majorIds: string[];
  experienceIds: string[];
  /** The areas it helps with, and what the student gets from it. */
  builds: Partial<Record<AreaId, string>>;
  blockedBy: string[];
  opensOn: string | null;
  closesOn: string | null;
  /** null when the page gives no time. */
  closesTime: string | null;
  /** false when this year's dates aren't on the official page yet. */
  datesPosted: boolean;
  dateNote: string | null;
  url: string;
  /** false hides the move everywhere. */
  confirmed: boolean;
  lastChecked: string;
};

export type Content = {
  /** Says the majors are placeholders. Not shown in the app. */
  majorsNote?: string;
  majors: Named[];
  schoolTypes: Named[];
  blockers: Blocker[];
  insiderLines: InsiderLine[];
  experiences: Experience[];
  moves: Move[];
};

export type Student = {
  grade: Grade;
  majorId: string;
  schoolTypeIds: string[];
  experienceIds: string[];
  /** The experiences they have done for a year or more. */
  yearIds: string[];
  blockerIds: string[];
};

export type PlanStatus = "todo" | "doing" | "done";
export type PlanItem = {
  id: string;
  status: PlanStatus;
  /** The last day they told us about it. */
  checkedOn: string;
};
