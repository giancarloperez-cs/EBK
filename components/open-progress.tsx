import { Heading } from "@/components/heading";
import { Button } from "@/components/ui/button";
import { content } from "@/lib/content";
import { getToday } from "@/lib/dates";
import { updateProgress } from "@/lib/progress";
import { readProgressCode } from "@/lib/progress-link";
import { clearHash } from "@/lib/use-hash";

type OpenProgressProps = { code: string; hasProgress: boolean };

/** Asks before a progress link replaces what is saved on this device. */
export function OpenProgress({ code, hasProgress }: OpenProgressProps) {
  const choices = readProgressCode(code, content, getToday());
  const major = content.majors.find(({ id }) => id === choices?.majorId)?.name;

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-5 pt-16 pb-12">
      <Heading>{choices ? "Open your saved progress?" : "That link didn’t work"}</Heading>
      {choices ? (
        <>
          <ul className="flex flex-col gap-1 rounded-xl border p-4 text-lg">
            <li>
              {choices.grade}th grade · {major}
            </li>
            <li>Experiences: {choices.experienceIds.length}</li>
            <li>In your plan: {choices.plan.filter(({ status }) => status === "doing").length}</li>
            <li>Finished: {choices.plan.filter(({ status }) => status === "done").length}</li>
          </ul>
          {hasProgress && <p>This replaces what’s saved on this device now.</p>}
          <Button
            className="h-12 text-base"
            onClick={() => {
              updateProgress({ ...choices, step: "done", lastCheckIn: null });
              clearHash();
            }}
          >
            Open it
          </Button>
        </>
      ) : (
        <p>Part of it may be missing. Try copying the whole link again.</p>
      )}
      <Button variant="outline" className="h-12 text-base" onClick={clearHash}>
        {hasProgress ? "Keep what’s on this device" : "Start fresh"}
      </Button>
    </main>
  );
}
