"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckIn } from "@/components/check-in";
import { TYPE_LABELS } from "@/components/resource-bits";
import { ResourceCard } from "@/components/resource-card";
import { SaveProgress } from "@/components/save-progress";
import { Button } from "@/components/ui/button";
import { content } from "@/lib/content";
import { dateLabel, getToday } from "@/lib/dates";
import { pickStart, rankResources, removeExpired } from "@/lib/fit";
import { answerCheckIn, nextCheckIn } from "@/lib/plan";
import { updateProgress, type Progress } from "@/lib/progress";
import type { Resource, ResourceType, Student } from "@/lib/types";

type DashboardProps = { progress: Progress; student: Student };

export function Dashboard({ progress, student }: DashboardProps) {
  const [filter, setFilter] = useState<ResourceType | "all">("all");
  const [showMore, setShowMore] = useState(false);
  const { plan, rejectedIds, lastCheckIn } = progress;
  const today = getToday();

  const byId = (id: string) => content.resources.find((resource) => resource.id === id);
  const inPlan = (status: "doing" | "done") =>
    plan.filter((item) => item.status === status).flatMap(({ id }) => byId(id) ?? []);
  const doing = inPlan("doing");
  const done = inPlan("done");
  const hidden = rejectedIds.flatMap((id) => byId(id) ?? []);

  const open = removeExpired(content.resources, today).filter(
    ({ id }) => !rejectedIds.includes(id) && !plan.some((item) => item.id === id),
  );
  const ranked = rankResources(open, student, content);
  const start = pickStart(ranked, today);
  const rest = ranked.filter((item) => item !== start);
  const shown = rest.filter(({ resource }) => filter === "all" || resource.type === filter);

  const major = content.majors.find(({ id }) => id === student.majorId)?.name;
  const experiences = content.experiences.filter(({ id }) => student.experienceIds.includes(id));
  // Skips anything in the plan that is no longer in content.json.
  const checkIn = nextCheckIn(
    plan.filter(({ id }) => byId(id)),
    lastCheckIn,
    today,
  );

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-5 pt-4 pb-12 lg:px-8">
      <header className="flex items-center justify-between gap-4 border-b pb-3">
        <h1 className="text-xl font-bold text-primary">EBK</h1>
        <Button
          variant="ghost"
          className="-mr-3 h-11 px-3 text-base"
          onClick={() => updateProgress({ step: "major" })}
        >
          {student.grade}th grade · {major}
          <span className="text-primary">Edit</span>
        </Button>
      </header>

      <CheckIn
        name={checkIn ? (byId(checkIn.id)?.name ?? null) : null}
        onAnswer={(answer) =>
          checkIn &&
          updateProgress({
            plan: answerCheckIn(plan, checkIn.id, answer, today),
            lastCheckIn: today,
          })
        }
        onAddExperience={() => updateProgress({ step: "experiences" })}
      />

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-12">
        <div className="flex min-w-0 flex-col gap-4">
          <section aria-labelledby="start-title" className="flex flex-col gap-3">
            <h2 id="start-title" className="text-2xl font-semibold">
              Start here
            </h2>
            {start ? (
              <ResourceCard ranked={start} today={today} top />
            ) : (
              <p className="text-muted-foreground">
                You’ve been through everything we have right now.
              </p>
            )}
          </section>

          {rest.length + hidden.length > 0 && (
            <Button
              variant="outline"
              aria-expanded={showMore}
              aria-controls="more-moves"
              className="h-12 text-base"
              onClick={() => setShowMore(!showMore)}
            >
              {showMore ? "See less" : rest.length > 0 ? `See more (${rest.length})` : "See more"}
            </Button>
          )}

          <section
            id="more-moves"
            aria-label="More moves"
            hidden={!showMore}
            className={showMore ? "flex flex-col gap-4" : undefined}
          >
            <div role="group" aria-label="Show only" className="flex flex-wrap gap-2">
              {(["all", ...Object.keys(TYPE_LABELS)] as (ResourceType | "all")[]).map((type) => (
                <Button
                  key={type}
                  variant={filter === type ? "default" : "outline"}
                  aria-pressed={filter === type}
                  className="h-11 rounded-full px-4 text-base"
                  onClick={() => setFilter(type)}
                >
                  {type === "all" ? "All" : TYPE_LABELS[type]}
                </Button>
              ))}
            </div>
            {shown.length === 0 && (
              <p className="text-muted-foreground">Nothing else here. Try another type.</p>
            )}
            <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {shown.map((item) => (
                <li key={item.resource.id} className="flex">
                  <ResourceCard ranked={item} today={today} />
                </li>
              ))}
            </ul>

            {hidden.length > 0 && (
              <details className="rounded-xl border px-4 py-1">
                <summary className="cursor-pointer py-2.5 font-medium">
                  Not for me ({hidden.length})
                </summary>
                <ul className="mt-2 divide-y">
                  {hidden.map(({ id, name }) => (
                    <li key={id} className="flex items-center justify-between gap-3 py-2">
                      {name}
                      <Button
                        variant="ghost"
                        aria-label={`Bring back ${name}`}
                        className="h-11 px-3 text-base text-primary"
                        onClick={() =>
                          updateProgress({ rejectedIds: rejectedIds.filter((other) => other !== id) })
                        }
                      >
                        Bring back
                      </Button>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </section>
        </div>

        <div className="flex min-w-0 flex-col gap-8">
          <section aria-labelledby="plan-title" className="flex flex-col gap-3">
            <h2 id="plan-title" className="text-xl font-semibold">
              My plan
            </h2>
            {doing.length === 0 ? (
              <p className="text-muted-foreground">
                Open a move and tap “I want to do this”. It’ll show up here.
              </p>
            ) : (
              <ul className="divide-y rounded-xl border">
                {doing.map((resource) => (
                  <PlanRow key={resource.id} resource={resource} today={today} />
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="experiences-title" className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 id="experiences-title" className="text-xl font-semibold">
                My experiences
              </h2>
              <Button
                variant="ghost"
                className="-mr-3 h-11 px-3 text-base text-primary"
                onClick={() => updateProgress({ step: "experiences" })}
              >
                Add or edit
              </Button>
            </div>
            {experiences.length + done.length === 0 ? (
              <p className="text-muted-foreground">Nothing here yet. Everyday things count.</p>
            ) : (
              <ul className="flex flex-wrap gap-2">
                {experiences.map(({ id, label }) => (
                  <li key={id} className="rounded-lg border px-3 py-1.5">
                    {label}
                  </li>
                ))}
                {done.map(({ id, name }) => (
                  <li
                    key={id}
                    className="rounded-lg bg-accent px-3 py-1.5 font-medium text-accent-foreground"
                  >
                    ✓ {name}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <SaveProgress choices={{ ...student, plan, rejectedIds }} />
        </div>
      </div>
    </main>
  );
}

function PlanRow({ resource, today }: { resource: Resource; today: string }) {
  return (
    <li>
      <Link
        href={`/resource/${resource.id}`}
        className="flex flex-col gap-1 rounded-xl p-4 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span className="font-semibold">{resource.name}</span>
        <span className="text-sm text-muted-foreground">{dateLabel(resource, today)}</span>
      </Link>
    </li>
  );
}
