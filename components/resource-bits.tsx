import type { FitLevel } from "@/lib/fit";
import type { ResourceType } from "@/lib/types";

export const TYPE_LABELS: Record<ResourceType, string> = {
  program: "Program",
  scholarship: "Scholarship",
  class: "Free class",
  money: "Help paying",
  "self-study": "Self-study",
};

const FIT_STYLES: Record<FitLevel, string> = {
  "Good fit": "bg-primary text-primary-foreground",
  "Worth a look": "bg-accent text-accent-foreground",
  "Check first": "bg-muted text-foreground",
};

export function FitBadge({ level }: { level: FitLevel }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-sm font-medium ${FIT_STYLES[level]}`}>
      {level}
    </span>
  );
}
