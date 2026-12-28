import type { Experience } from "./types.ts";

const toWords = (text: string) => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

/** Keeps experiences where every typed word starts a word in the label or search words. */
export function searchExperiences(experiences: Experience[], query: string): Experience[] {
  const typed = toWords(query);
  return experiences.filter(({ label, searchWords }) => {
    const words = toWords(`${label} ${searchWords}`);
    return typed.every((part) => words.some((word) => word.startsWith(part)));
  });
}

/** Sorts experiences under their group names, in the order they appear. */
export function groupExperiences(experiences: Experience[]): [string, Experience[]][] {
  const groups = new Map<string, Experience[]>();
  for (const experience of experiences) {
    groups.set(experience.group, [...(groups.get(experience.group) ?? []), experience]);
  }
  return [...groups];
}
