"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heading } from "@/components/heading";
import { Button, buttonVariants } from "@/components/ui/button";
import { content } from "@/lib/content";
import { addToPlan, removeFromPlan, setStatus } from "@/lib/plan";
import { updateProgress, useProgress } from "@/lib/progress";
import { getReason } from "@/lib/recommend";
import { toStudent } from "@/lib/student";
import { dateLine, dayOf, formatDate, getNow, isClosed } from "@/lib/time";
import type { Move } from "@/lib/types";

export function MovePage({ move }: { move: Move }) {
  const progress = useProgress();
  const router = useRouter();
  if (!progress) return null;

  const { plan, rejectedIds } = progress;
  const { id } = move;
  const now = getNow();
  const today = dayOf(now);
  const student = toStudent(progress);
  const reason = student && getReason(move, student, content);
  const status = plan.find((item) => item.id === id)?.status;
  const rejected = rejectedIds.includes(id);
  const closed = isClosed(move, now);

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
        ← Home
      </Link>

      <article className="grid flex-1 content-start gap-7 pt-4 pb-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12">
        <div className="flex min-w-0 flex-col gap-7">
          <div className="flex flex-col gap-3">
            <Heading>{move.name}</Heading>
            <p className="text-lg">{move.summary}</p>
          </div>

          {reason && (
            <section aria-labelledby="fit-title" className="flex flex-col gap-2">
              <h2 id="fit-title" className="text-2xl font-bold">
                Why this one
              </h2>
              <p>{reason}</p>
            </section>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <ProsCons title="Pros" items={move.pros} mark="+" />
            <ProsCons title="Cons" items={move.cons} mark="–" />
          </div>

          <section
            aria-labelledby="first-step-title"
            className="flex flex-col gap-1 border-t-2 border-foreground pt-3"
          >
            <h2 id="first-step-title" className="text-2xl font-bold">
              First step
            </h2>
            <p className="text-lg">{move.firstStep}</p>
          </section>
        </div>

        <div className="flex min-w-0 flex-col gap-7">
          <dl className="divide-y border-y">
            <Fact label="Cost">{move.cost}</Fact>
            <Fact label="Time">{move.timeNeeded}</Fact>
            <Fact label="Who can apply">{move.whoCanApply}</Fact>
            <Fact label="Dates">{dateLine(move, now)}</Fact>
            {move.dateNote && <Fact label="Dates to know">{move.dateNote}</Fact>}
            <Fact label="Last checked">{formatDate(move.lastChecked)}</Fact>
          </dl>

          <a
            href={move.url}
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
              disabled={closed}
              onClick={save({ plan: addToPlan(plan, id, today), rejectedIds: notRejected })}
            >
              I’ll do this
            </BigButton>
          </>
        )}
        {(status === "todo" || status === "doing") && (
          <>
            <BigButton
              variant="outline"
              onClick={save({ plan: removeFromPlan(plan, id) })}
            >
              Take off my plan
            </BigButton>
            <BigButton onClick={save({ plan: setStatus(plan, id, "done", today) })}>
              I finished this
            </BigButton>
          </>
        )}
        {status === "done" && (
          <BigButton
            variant="outline"
            className="col-span-2 h-12 text-base lg:px-8"
            onClick={save({ plan: setStatus(plan, id, "doing", today) })}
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
    <section className="border-t pt-3">
      <h2 className="mb-2 font-semibold">{title}</h2>
      <ul className="flex flex-col gap-2">
        {items.map((item) => (
          <li key={item} className="flex gap-2">
            <span aria-hidden className="font-semibold">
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
