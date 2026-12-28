import { content } from "@/lib/content";
import type { Progress } from "@/lib/progress";
import type { Student } from "@/lib/types";

/** null until onboarding has a major and a grade we recognize. */
export function toStudent({ majorId, grade, experienceIds }: Progress): Student | null {
  const major = content.majors.find(({ id }) => id === majorId);
  return major && grade ? { majorId: major.id, grade, experienceIds } : null;
}
