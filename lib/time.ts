import type { Move } from "./types.ts";

/** Right now in Los Angeles, as YYYY-MM-DDTHH:MM, so it can be compared as text. */
export function getNow(date = new Date()): string {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Los_Angeles",
    dateStyle: "short",
    timeStyle: "short",
  })
    .format(date)
    .replace(" ", "T");
}

export const dayOf = (now: string) => now.slice(0, 10);

/** Turns "2027-03-01" into "Mar 1" or "March 1, 2027" without shifting time zones. */
export function formatDate(date: string, style: "long" | "short" = "long"): string {
  const [year, month, day] = date.split("-").map(Number);
  const options: Intl.DateTimeFormatOptions =
    style === "long" ? { dateStyle: "long" } : { month: "short", day: "numeric" };
  return new Date(year, month - 1, day).toLocaleDateString("en-US", options);
}

/** Turns "17:00" into "5 p.m." and "23:59" into "11:59 p.m.". */
export function formatTime(time: string): string {
  const [hour, minute] = time.split(":").map(Number);
  const minutes = minute === 0 ? "" : `:${String(minute).padStart(2, "0")}`;
  // The space can't break, so "p.m." never lands on its own line.
  return `${hour % 12 || 12}${minutes}\u00a0${hour < 12 ? "a.m." : "p.m."}`;
}

/** With no closing time on the page, it counts as open until the end of that day. */
export function isClosed({ closesOn, closesTime }: Move, now: string): boolean {
  return closesOn !== null && now > `${closesOn}T${closesTime ?? "23:59"}`;
}

/** The short line about dates, like "Opens Jan 11. Closes Jan 15, 11:59 p.m." */
export function dateLine(move: Move, now: string): string {
  const { opensOn, closesOn, closesTime, datesPosted } = move;
  if (isClosed(move, now)) return "Closed";
  const parts = [];
  if (opensOn && opensOn > dayOf(now)) parts.push(`Opens ${formatDate(opensOn, "short")}`);
  if (closesOn) {
    const time = closesTime ? formatTime(closesTime) : "check the time";
    parts.push(`Closes ${formatDate(closesOn, "short")}, ${time}`);
  } else if (!datesPosted) {
    parts.push(opensOn ? "Closing date not posted yet" : "Dates not posted yet");
  }
  // A time like "5 p.m." already ends in a period.
  return parts.join(". ") || "No set deadline";
}
