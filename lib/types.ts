export type Grade = "9" | "10" | "11" | "12" | "college";
export type Barrier = "money" | "rides" | "time" | "family";

export type Experience = { id: string; label: string; trackIds: string[] };

export type Track = { id: string; name: string; description: string };

export type Move = {
  id: string;
  trackId: string;
  title: string;
  why: string;
  firstStep: string;
  timeNeeded: string;
  grades: Grade[];
  /** What a student must have to do this move. */
  needs: Barrier[];
  /** Dates are YYYY-MM-DD. null means there is no deadline. */
  deadline: string | null;
  lastChecked: string;
};

export type Content = {
  experiences: Experience[];
  tracks: Track[];
  moves: Move[];
};

export type Student = {
  grade: Grade;
  /** What gets in the student's way. */
  barriers: Barrier[];
  experienceIds: string[];
  doneIds: string[];
  rejectedIds: string[];
};
