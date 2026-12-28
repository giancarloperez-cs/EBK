"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heading } from "@/components/heading";
import { FitBadge, TYPE_LABELS } from "@/components/resource-bits";
import { Button, buttonVariants } from "@/components/ui/button";
import { content } from "@/lib/content";
import { formatDate, getToday } from "@/lib/dates";
import { getFit } from "@/lib/fit";
import { addToPlan, answerCheckIn } from "@/lib/plan";
import { updateProgress, useProgress } from "@/lib/progress";
import { toStudent } from "@/lib/student";
import type { Resource } from "@/lib/types";

export function ResourcePage({ resource }: { resource: Resource }) {
  const progress = useProgress();
  const router = useRouter();
  if (!progress) return null;

  const { plan, rejectedIds } = progress;
  const { id } = resource;
  const today = getToday();
  const student = toStudent(progress);
  const fit = student && getFit(resource, student, content);
  const status = plan.find((item) => item.id === id)?.status;
  const rejected = rejectedIds.includes(id);
  const expired = resource.deadline !== null && resource.deadline < today;

  const save = (changes: Parameters<typeof updateProgress>[0]) => () => {
    updateProgress(changes);
    router.push("/");
  };
  const notRejected = rejectedIds.filter((other) => other !== id);

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-5 pt-4 lg:max-w-6xl lg:px-8">
      <Link
        href="/"
        className={`${buttonVariants({ variant: "ghost" })} -ml-3 h-11 self-start px-3 text-base`}
      >
        ← Dashboard
      </Link>

      <article className="grid flex-1 content-start gap-7 pt-4 pb-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12">
        <div className="flex min-w-0 flex-col gap-7">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground">{TYPE_LABELS[resource.type]}</span>
              {fit && <FitBadge level={fit.level} />}
            </div>
            <Heading>{resource.name}</Heading>
            <p className="text-lg">{resource.summary}</p>
          </div>

          {fit && fit.reasons.length + fit.checks.length > 0 && (
            <section aria-labelledby="fit-title" className="flex flex-col gap-2">
              <h2 id="fit-title" className="text-lg font-semibold">
                Does this fit you?
              </h2>
              <ul className="flex flex-col gap-1">
                {fit.reasons.map((reason) => (
                  <li key={reason}>✓ {reason}</li>
                ))}
                {fit.checks.map((check) => (
                  <li key={check}>
                    <strong className="font-semibold">Check first:</strong> {check}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <ProsCons title="Pros" items={resource.pros} mark="+" />
            <ProsCons title="Cons" items={resource.cons} mark="–" />
          </div>

          <section
            aria-labelledby="first-step-title"
            className="flex flex-col gap-1 rounded-xl bg-accent p-4 text-accent-foreground"
          >
            <h2 id="first-step-title" className="font-semibold">
              Start here
            </h2>
            <p className="text-lg">{resource.firstStep}</p>
          </section>

          {resource.insiderTip && (
            <section aria-labelledby="tip-title" className="flex flex-col gap-1">
              <h2 id="tip-title" className="text-lg font-semibold">
                Insider tip
              </h2>
              <p>{resource.insiderTip}</p>
            </section>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-7">
          <dl className="divide-y border-y">
            <Fact label="Cost">{resource.cost}</Fact>
            <Fact label="Time">{resource.timeNeeded}</Fact>
            <Fact label="Who can apply">{resource.whoCanApply}</Fact>
            {resource.opensOn && <Fact label="Opens">{formatDate(resource.opensOn)}</Fact>}
            {resource.deadline && (
              <Fact label="Deadline">
                {formatDate(resource.deadline)}
                {expired && " (passed)"}
              </Fact>
            )}
            {resource.dateNote && <Fact label="Dates to know">{resource.dateNote}</Fact>}
            <Fact label="Last checked">{formatDate(resource.lastChecked)}</Fact>
          </dl>

          <a
            href={resource.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`${buttonVariants({ variant: "outline" })} h-12 text-base`}
          >
            Open the official page ↗
          </a>
        </div>
      </article>

      <div className="sticky bottom-0 -mx-5 grid grid-cols-2 gap-3 border-t bg-background px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:-mx-8 lg:flex lg:justify-end lg:px-8">
        {status === undefined && (
          <>
            {rejected ? (
              <BigButton variant="outline" onClick={save({ rejectedIds: notRejected })}>
                Bring back
              </BigButton>
            ) : (
              <BigButton variant="outline" onClick={save({ rejectedIds: [...rejectedIds, id] })}>
                Not for me
              </BigButton>
            )}
            <BigButton
              disabled={expired}
              onClick={save({ plan: addToPlan(plan, id, today), rejectedIds: notRejected })}
            >
              I want to do this
            </BigButton>
          </>
        )}
        {status === "doing" && (
          <>
            <BigButton
              variant="outline"
              onClick={save({ plan: answerCheckIn(plan, id, "dropped", today) })}
            >
              Take off my plan
            </BigButton>
            <BigButton onClick={save({ plan: answerCheckIn(plan, id, "done", today) })}>
              I finished this
            </BigButton>
          </>
        )}
        {status === "done" && (
          <BigButton
            variant="outline"
            className="col-span-2 h-12 text-base lg:px-8"
            onClick={save({ plan: answerCheckIn(plan, id, "still", today) })}
          >
            Not finished? Put it back on my plan
          </BigButton>
        )}
      </div>
    </main>
  );
}

function BigButton(props: React.ComponentProps<typeof Button>) {
  return <Button className="h-12 text-base lg:px-8" {...props} />;
}

function ProsCons({ title, items, mark }: { title: string; items: string[]; mark: string }) {
  return (
    <section className="rounded-xl border p-4">
      <h2 className="mb-2 font-semibold">{title}</h2>
      <ul className="flex flex-col gap-2">
        {items.map((item) => (
          <li key={item} className="flex gap-2">
            <span aria-hidden className="font-semibold text-primary">
              {mark}
            </span>
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr] lg:grid-cols-1">
      <dt className="text-muted-foreground">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
