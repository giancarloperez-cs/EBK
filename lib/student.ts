import { content } from "@/lib/content";
import type { Progress } from "@/lib/progress";
import type { Student } from "@/lib/types";

/** null until setup has a major and a grade we recognize. */
export function toStudent(progress: Progress): Student | null {
  const { majorId, grade, schoolTypeIds, experienceIds, yearIds, blockerIds } = progress;
  if (!grade || !content.majors.some(({ id }) => id === majorId) || !majorId) return null;
  return { majorId, grade, schoolTypeIds, experienceIds, yearIds, blockerIds };
}
