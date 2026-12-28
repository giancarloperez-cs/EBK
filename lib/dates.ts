import type { Resource } from "./types.ts";

/** Today on the student's phone, as YYYY-MM-DD. */
export function getToday(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

/** Turns "2027-03-01" into "March 1, 2027" without shifting time zones. */
export function formatDate(date: string, style: "long" | "short" = "long"): string {
  const [year, month, day] = date.split("-").map(Number);
  const options: Intl.DateTimeFormatOptions =
    style === "long" ? { dateStyle: "long" } : { month: "short", day: "numeric" };
  return new Date(year, month - 1, day).toLocaleDateString("en-US", options);
}

/** The short date line on a card. */
export function dateLabel({ opensOn, deadline, dateNote }: Resource, today: string): string {
  if (deadline && deadline < today) return "Deadline passed";
  const parts = [];
  if (opensOn && opensOn > today) parts.push(`Opens ${formatDate(opensOn, "short")}`);
  if (deadline) parts.push(`Due ${formatDate(deadline, "short")}`);
  return parts.join(" · ") || dateNote || "Any time";
}
