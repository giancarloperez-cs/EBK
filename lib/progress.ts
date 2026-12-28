import { useSyncExternalStore } from "react";
import type { Grade, PlanItem } from "@/lib/types";

const STEPS = ["major", "grade", "experiences", "done"] as const;
export type Step = (typeof STEPS)[number];

export type Progress = {
  /** Where they are in onboarding. "done" shows the dashboard. */
  step: Step;
  majorId: string | null;
  grade: Grade | null;
  schoolTypeIds: string[];
  experienceIds: string[];
  yearIds: string[];
  blockerIds: string[];
  plan: PlanItem[];
  rejectedIds: string[];
  lastCheckIn: string | null;
};

export const EMPTY_PROGRESS: Progress = {
  step: "major",
  majorId: null,
  grade: null,
  schoolTypeIds: [],
  experienceIds: [],
  yearIds: [],
  blockerIds: [],
  plan: [],
  rejectedIds: [],
  lastCheckIn: null,
};

export const GRADES: Grade[] = ["9", "10", "11", "12"];

// The number changes when the saved format does, so old data is ignored.
const KEY = "ebk-progress-4";
const listeners = new Set<() => void>();
let current: Progress | null = null;

function textList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
}

function planList(value: unknown): PlanItem[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (item) =>
      typeof item?.id === "string" &&
      typeof item.checkedOn === "string" &&
      ["todo", "doing", "done"].includes(item.status),
  );
}

/** Anything missing or damaged in the saved data falls back to empty. */
function read(): Progress {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return {
      step: STEPS.find((s) => s === saved.step) ?? "major",
      majorId: typeof saved.majorId === "string" ? saved.majorId : null,
      grade: GRADES.find((g) => g === saved.grade) ?? null,
      schoolTypeIds: textList(saved.schoolTypeIds),
      experienceIds: textList(saved.experienceIds),
      yearIds: textList(saved.yearIds),
      blockerIds: textList(saved.blockerIds),
      plan: planList(saved.plan),
      rejectedIds: textList(saved.rejectedIds),
      lastCheckIn: typeof saved.lastCheckIn === "string" ? saved.lastCheckIn : null,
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
