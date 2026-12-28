import type { Content, Move, Student } from "./types.ts";

export const TODAY = "2027-01-10";

export function makeMove(id: string, changes: Partial<Move> = {}): Move {
  return {
    id,
    title: id,
    insider: { rule: "rule", whyNobodyTellsYou: "why" },
    why: "",
    firstStep: "",
    timeNeeded: "",
    areaIds: ["show"],
    goalIds: ["health", "cs"],
    grades: ["9", "10", "11", "12"],
    needs: [],
    classIds: [],
    deadline: null,
    lastChecked: TODAY,
    ...changes,
  };
}

export const content: Content = {
  goals: [
    { id: "health", name: "Health" },
    { id: "cs", name: "CS" },
  ],
  areas: [
    { id: "depth", name: "Depth" },
    { id: "show", name: "Show" },
    { id: "helping", name: "Helping" },
    { id: "adult", name: "Adult" },
  ],
  classes: [{ id: "bio", name: "biology" }],
  experiences: [
    { id: "built", label: "Built", areaIds: ["show"] },
    { id: "fixed", label: "Fixed", areaIds: ["show"] },
    { id: "tutored", label: "Tutored", areaIds: ["helping"] },
    { id: "translated", label: "Translated", areaIds: ["helping"] },
    { id: "job", label: "Job", areaIds: ["adult"] },
    { id: "club", label: "Club", areaIds: ["adult"] },
  ],
  moves: [
    makeMove("show-move"),
    makeMove("adult-move", { areaIds: ["adult"] }),
    makeMove("helping-move", { areaIds: ["helping"] }),
    makeMove("depth-move", { areaIds: ["depth"] }),
  ],
};

export const student: Student = {
  goalId: "health",
  grade: "11",
  experienceIds: [],
  longIds: [],
  needAnswers: {},
  classAnswers: {},
  doneIds: [],
  rejectedIds: [],
};
