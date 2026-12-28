export type Grade = "9" | "10" | "11" | "12";
export type Need = "money" | "rides" | "time" | "family";
export type AreaId = "depth" | "show" | "helping" | "adult";
export type Level = "Not yet" | "Started" | "Strong";

/** "SAMPLE" marks a placeholder. Real content leaves it out. */
type Tagged = { id: string; tag?: string };

export type Goal = Tagged & { name: string };
export type Area = { id: AreaId; name: string };
export type SchoolClass = Tagged & { name: string };
/** Depth is never listed here. It comes from sticking with something. */
export type Experience = Tagged & { label: string; areaIds: AreaId[] };

export type Move = Tagged & {
  title: string;
  /** The unwritten rule. A move without both parts is never shown. */
  insider: { rule: string; whyNobodyTellsYou: string };
  why: string;
  firstStep: string;
  timeNeeded: string;
  areaIds: AreaId[];
  goalIds: string[];
  grades: Grade[];
  needs: Need[];
  classIds: string[];
  /** Dates are YYYY-MM-DD. null means there is no deadline. */
  deadline: string | null;
  lastChecked: string;
};

export type Content = {
  goals: Goal[];
  areas: Area[];
  classes: SchoolClass[];
  experiences: Experience[];
  moves: Move[];
};

/** Yes/no answers. Anything not listed has not been asked yet. */
export type Answers = Partial<Record<string, boolean>>;

export type Student = {
  goalId: string;
  grade: Grade;
  experienceIds: string[];
  /** Experiences they have stuck with for a year or more. */
  longIds: string[];
  needAnswers: Answers;
  classAnswers: Answers;
  doneIds: string[];
  rejectedIds: string[];
};
