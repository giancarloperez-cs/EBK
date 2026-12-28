import Link from "next/link";
import { Button } from "@/components/ui/button";
import { dateLine } from "@/lib/time";
import type { Move, PlanItem, PlanStatus } from "@/lib/types";

const COLUMNS: { status: PlanStatus; name: string; next?: { status: PlanStatus; label: string } }[] =
  [
    { status: "todo", name: "To do", next: { status: "doing", label: "I started" } },
    { status: "doing", name: "Doing", next: { status: "done", label: "I did it" } },
    { status: "done", name: "Done" },
  ];

type PlanProps = {
  items: { item: PlanItem; move: Move }[];
  now: string;
  onChange: (id: string, status: PlanStatus) => void;
};

export function Plan({ items, now, onChange }: PlanProps) {
  return (
    <section aria-labelledby="plan-title">
      <h2 id="plan-title" className="text-3xl font-bold tracking-tight">
        Your plan
      </h2>
      {items.length === 0 ? (
        <p className="mt-2">Nothing yet. Tap “I’ll do this” on a move and it lands here.</p>
      ) : (
        <div className="mt-4 grid gap-8 md:grid-cols-3">
          {COLUMNS.map(({ status, name, next }) => {
            const here = items.filter(({ item }) => item.status === status);
            return (
              <div key={status}>
                <h3 className="border-b border-foreground pb-1.5 font-sans font-semibold">{name}</h3>
                {here.length === 0 && <p className="pt-3 text-muted-foreground">Nothing here</p>}
                <ul className="divide-y">
                  {here.map(({ move }) => (
                    <li key={move.id} className="py-1.5">
                      <Link
                        href={`/move/${move.id}`}
                        className="inline-block py-2 font-medium underline decoration-1 underline-offset-4 hover:decoration-3"
                      >
                        {move.name}
                      </Link>
                      {next && (
                        <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4">
                          <span className="text-sm text-muted-foreground">{dateLine(move, now)}</span>
                          <Button
                            variant="ghost"
                            aria-label={`${next.label}: ${move.name}`}
                            onClick={() => onChange(move.id, next.status)}
                          >
                            {next.label}
                          </Button>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
