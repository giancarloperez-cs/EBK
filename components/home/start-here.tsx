import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import type { RankedMove } from "@/lib/recommend";
import { dateLine } from "@/lib/time";

type StartHereProps = { start: RankedMove | undefined; now: string; onAdd: (id: string) => void };

export function StartHere({ start, now, onAdd }: StartHereProps) {
  if (!start) {
    return (
      <section aria-labelledby="start-title">
        <h2 id="start-title" className="text-lg font-bold">
          Start here
        </h2>
        <p className="mt-2">You’ve been through every move we have for you right now.</p>
      </section>
    );
  }
  const { move, reason } = start;
  return (
    <section aria-labelledby="start-title" className="border-t-4 border-foreground pt-4">
      <h2 id="start-title" className="text-lg font-bold">
        Start here
      </h2>
      <h3 className="mt-1 text-[1.75rem] leading-[1.1] font-bold tracking-tight text-balance">{move.name}</h3>
      <p className="mt-3">{reason}</p>
      <dl className="mt-4 flex flex-col gap-3">
        <Row label="First step">{move.firstStep}</Row>
        <Row label="Time">{move.timeNeeded}</Row>
        <Row label="Dates">{dateLine(move, now)}</Row>
      </dl>
      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
        <Button onClick={() => onAdd(move.id)}>I’ll do this</Button>
        <Link href={`/move/${move.id}`} className={buttonVariants({ variant: "ghost" })}>
          Read more first
        </Link>
      </div>
    </section>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[5.5rem_1fr]">
      <dt className="text-muted-foreground">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
