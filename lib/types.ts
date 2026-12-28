export type Grade = "9" | "10" | "11" | "12";
export type ResourceType = "program" | "scholarship" | "class" | "money" | "self-study";

export type Major = { id: string; name: string };
export type Experience = {
  id: string;
  label: string;
  group: string;
  /** Other words a student might search for. Not shown. */
  searchWords: string;
};

/** Dates are YYYY-MM-DD. */
export type Resource = {
  id: string;
  type: ResourceType;
  name: string;
  summary: string;
  firstStep: string;
  pros: string[];
  cons: string[];
  cost: string;
  /** false when it costs something, or the official page doesn't say. */
  isFree: boolean;
  timeNeeded: string;
  whoCanApply: string;
  /** Set when it is only for some students and we don't ask about that. */
  limitedTo: string | null;
  grades: Grade[];
  /** Empty means it suits any major. */
  majorIds: string[];
  /** Experiences this builds on. */
  experienceIds: string[];
  opensOn: string | null;
  deadline: string | null;
  dateNote: string | null;
  /** The official page. */
  url: string;
  insiderTip: string | null;
  lastChecked: string;
};

export type Content = {
  /** Says the majors are placeholders. Not shown in the app. */
  majorsNote?: string;
  majors: Major[];
  experiences: Experience[];
  resources: Resource[];
};

export type Student = { majorId: string; grade: Grade; experienceIds: string[] };

export type PlanItem = {
  id: string;
  status: "doing" | "done";
  /** The last day they told us about it. */
  checkedOn: string;
};
