import { useSyncExternalStore } from "react";
import type { Barrier, Grade } from "@/lib/types";

export const SCREENS = ["start", "about", "experiences", "tracks", "next-move"] as const;
export type ScreenName = (typeof SCREENS)[number];

export type Progress = {
  screen: ScreenName;
  grade: Grade | null;
  barriers: Barrier[];
  experienceIds: string[];
  doneIds: string[];
  rejectedIds: string[];
};

export const EMPTY_PROGRESS: Progress = {
  screen: "start",
  grade: null,
  barriers: [],
  experienceIds: [],
  doneIds: [],
  rejectedIds: [],
};

const KEY = "ebk-progress";
const listeners = new Set<() => void>();
let current: Progress | null = null;

const GRADES: Grade[] = ["9", "10", "11", "12", "college"];

function textList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
}

/** Anything missing or damaged in the saved data falls back to empty. */
function read(): Progress {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    const grade = GRADES.find((g) => g === saved.grade) ?? null;
    const screen = SCREENS.find((s) => s === saved.screen) ?? "start";
    return {
      screen: grade ? screen : "start",
      grade,
      barriers: textList(saved.barriers) as Barrier[],
      experienceIds: textList(saved.experienceIds),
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
