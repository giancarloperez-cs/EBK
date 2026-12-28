"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { RankedMove } from "@/lib/recommend";
import { dateLine } from "@/lib/time";
import type { Move } from "@/lib/types";

type MoreMovesProps = {
  ranked: RankedMove[];
  rejected: Move[];
  now: string;
  onBringBack: (id: string) => void;
};

export function MoreMoves({ ranked, rejected, now, onBringBack }: MoreMovesProps) {
  const [open, setOpen] = useState(false);
  if (ranked.length + rejected.length === 0) return null;

  return (
    <section aria-labelledby="more-title">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 id="more-title" className="text-3xl font-bold tracking-tight">
          More moves
        </h2>
        <Button
          variant="outline"
          aria-expanded={open}
          aria-controls="more-list"
          onClick={() => setOpen(!open)}
        >
          {open ? "See less" : `See more (${ranked.length})`}
        </Button>
      </div>
      <div id="more-list" hidden={!open}>
        <ul className="mt-4 divide-y border-t">
          {ranked.map(({ move, reason }) => (
            <li key={move.id} className="py-3 md:grid md:grid-cols-[1fr_16rem] md:gap-10">
              <div>
                <Link
                  href={`/move/${move.id}`}
                  className="inline-block py-2 text-lg font-semibold underline decoration-1 underline-offset-4 hover:decoration-3"
                >
                  {move.name}
                </Link>
                <p>{reason}</p>
              </div>
              <p className="mt-2 text-sm text-muted-foreground md:mt-2.5">
                <span className="block font-medium text-foreground">{dateLine(move, now)}</span>
                <span className="block">{move.costShort}</span>
                {move.onlyFor && <span className="block">For: {move.onlyFor.toLowerCase()}</span>}
              </p>
            </li>
          ))}
        </ul>
        {rejected.length > 0 && (
          <div className="mt-8">
            <h3 className="font-sans font-semibold">You said these aren’t for you</h3>
            <ul className="mt-1">
              {rejected.map(({ id, name }) => (
                <li key={id} className="flex flex-wrap items-center justify-between gap-x-4">
                  {name}
                  <Button
                    variant="ghost"
                    aria-label={`Bring back ${name}`}
                    onClick={() => onBringBack(id)}
                  >
                    Bring it back
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
