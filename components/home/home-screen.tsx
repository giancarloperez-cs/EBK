"use client";

import { useState } from "react";
import { CheckIn } from "@/components/home/check-in";
import { InsiderLines } from "@/components/home/insider-lines";
import { MoreMoves } from "@/components/home/more-moves";
import { Plan } from "@/components/home/plan";
import { Standing } from "@/components/home/standing";
import { StartHere } from "@/components/home/start-here";
import { SaveProgress } from "@/components/save-progress";
import { Button } from "@/components/ui/button";
import { getStanding, joinNames } from "@/lib/areas";
import { content } from "@/lib/content";
import { DEMO } from "@/lib/demo";
import { addToPlan, nextCheckIn, removeFromPlan, setStatus } from "@/lib/plan";
import { updateProgress, type Progress } from "@/lib/progress";
import { pickLines, pickStart, rankMoves, removeMoves } from "@/lib/recommend";
import { dayOf, getNow } from "@/lib/time";
import type { Student } from "@/lib/types";

type HomeScreenProps = { progress: Progress; student: Student };

export function HomeScreen({ progress, student }: HomeScreenProps) {
  const [justAdded, setJustAdded] = useState<string | null>(null);
  const { plan, rejectedIds, lastCheckIn } = progress;
  const now = getNow();
  const today = dayOf(now);

  const findMove = (id: string) => content.moves.find((move) => move.id === id && move.confirmed);
  const planItems = plan.flatMap((item) => {
    const move = findMove(item.id);
    return move ? [{ item, move }] : [];
  });
  const usedIds = [...plan.map(({ id }) => id), ...rejectedIds];
  const ranked = rankMoves(
    removeMoves(content.moves, student, usedIds, now),
    student,
    content,
  );
  const start = pickStart(ranked, student, now);
  const lines = pickLines(student, content, DEMO);
  const checkInId = nextCheckIn(planItems.map(({ item }) => item), lastCheckIn, today)?.id;
  const checkIn = checkInId ? findMove(checkInId) : undefined;

  const major = content.majors.find(({ id }) => id === student.majorId)?.name;
  const schools = content.schoolTypes
    .filter(({ id }) => id !== "not-sure" && student.schoolTypeIds.includes(id))
    .map(({ name }) => name);

  return (
    <main className="mx-auto w-full max-w-[74rem] px-5 pb-16 lg:px-10">
      <header className="flex items-center justify-between gap-4 py-2">
        <p className="font-heading text-xl font-extrabold">EBK</p>
        <p className="flex items-center gap-3 text-sm">
          <span>
            {student.grade}th grade, {major}
            {schools.length > 0 && (
              <span className="hidden sm:inline">, {joinNames(schools)}</span>
            )}
          </span>
          <Button
            variant="ghost"
            className="text-sm"
            onClick={() => updateProgress({ step: "major" })}
          >
            Edit
          </Button>
        </p>
      </header>

      {checkIn && (
        <CheckIn
          name={checkIn.name}
          onAnswer={(answer) =>
            updateProgress({
              lastCheckIn: today,
              plan:
                answer === "dropped"
                  ? removeFromPlan(plan, checkIn.id)
                  : setStatus(plan, checkIn.id, answer === "did" ? "done" : "doing", today),
            })
          }
        />
      )}

      <div
        className={`grid gap-12 pt-5 ${lines.length > 0 ? "lg:grid-cols-[1.4fr_1fr] lg:gap-16" : "max-w-2xl"}`}
      >
        {lines.length > 0 ? <InsiderLines lines={lines} /> : <h1 className="sr-only">Home</h1>}
        <div>
          <StartHere
            start={start}
            now={now}
            onAdd={(id) => {
              updateProgress({ plan: addToPlan(plan, id, today) });
              setJustAdded(id);
            }}
          />
          <p role="status" className="mt-3 text-sm">
            {justAdded && `${findMove(justAdded)?.name} is in your plan. Here’s the next one.`}
          </p>
        </div>
      </div>

      <div className="mt-14 flex flex-col gap-16">
        <Plan
          items={planItems}
          now={now}
          onChange={(id, status) => updateProgress({ plan: setStatus(plan, id, status, today) })}
        />
        <Standing
          items={getStanding(student, content)}
          onEdit={() => updateProgress({ step: "experiences" })}
        />
        <MoreMoves
          ranked={ranked.filter((item) => item !== start)}
          rejected={rejectedIds.flatMap((id) => findMove(id) ?? [])}
          now={now}
          onBringBack={(id) =>
            updateProgress({ rejectedIds: rejectedIds.filter((other) => other !== id) })
          }
        />
        <SaveProgress choices={{ ...student, plan, rejectedIds }} />
      </div>
    </main>
  );
}
