import { useSyncExternalStore } from "react";
import type { Answers, Grade } from "@/lib/types";

const SCREENS = ["start", "goal", "main", "move"] as const;
export type ScreenName = (typeof SCREENS)[number];

export type Progress = {
  screen: ScreenName;
  goalId: string | null;
  grade: Grade | null;
  experienceIds: string[];
  longIds: string[];
  needAnswers: Answers;
  classAnswers: Answers;
  doneIds: string[];
  rejectedIds: string[];
};

export const EMPTY_PROGRESS: Progress = {
  screen: "start",
  goalId: null,
  grade: null,
  experienceIds: [],
  longIds: [],
  needAnswers: {},
  classAnswers: {},
  doneIds: [],
  rejectedIds: [],
};

export const GRADES: Grade[] = ["9", "10", "11", "12"];

// The number changes when the saved format does, so old data is ignored.
const KEY = "ebk-progress-2";
const listeners = new Set<() => void>();
let current: Progress | null = null;

function textList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
}

function answers(value: unknown): Answers {
  if (typeof value !== "object" || value === null) return {};
  return Object.fromEntries(Object.entries(value).filter(([, v]) => typeof v === "boolean"));
}

/** Anything missing or damaged in the saved data falls back to empty. */
function read(): Progress {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return {
      screen: SCREENS.find((s) => s === saved.screen) ?? "start",
      goalId: typeof saved.goalId === "string" ? saved.goalId : null,
      grade: GRADES.find((g) => g === saved.grade) ?? null,
      experienceIds: textList(saved.experienceIds),
      longIds: textList(saved.longIds),
      needAnswers: answers(saved.needAnswers),
      classAnswers: answers(saved.classAnswers),
      doneIds: textList(saved.doneIds),
      rejectedIds: textList(saved.rejectedIds),
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}

function getProgress(): Progress {
  current ??= read();
  return current;
}

export function updateProgress(changes: Partial<Progress>) {
  current = { ...getProgress(), ...changes };
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // Storage can be off (private browsing). The app still works until refresh.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** null while the page is loading, before the phone's saved data can be read. */
export function useProgress(): Progress | null {
  return useSyncExternalStore(subscribe, getProgress, () => null);
}
