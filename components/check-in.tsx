"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { CheckInAnswer } from "@/lib/plan";

type CheckInProps = {
  /** The thing to ask about, or null when there is nothing to ask. */
  name: string | null;
  onAnswer: (answer: CheckInAnswer) => void;
  onAddExperience: () => void;
};

export function CheckIn({ name, onAnswer, onAddExperience }: CheckInProps) {
  const [answered, setAnswered] = useState(false);
  if (!name && !answered) return null;

  const answer = (choice: CheckInAnswer) => () => {
    onAnswer(choice);
    setAnswered(true);
  };

  return (
    <section
      aria-labelledby="check-in-title"
      className="flex flex-col gap-4 rounded-xl bg-primary p-5 text-primary-foreground"
    >
      <h2 id="check-in-title" className="text-xl font-semibold text-balance">
        {answered ? "Got it. Done anything new since last time?" : `How’s it going with ${name}?`}
      </h2>
      <div className="flex flex-wrap gap-2">
        {answered ? (
          <>
            <LightButton onClick={onAddExperience}>Add something</LightButton>
            <LightButton onClick={() => setAnswered(false)}>Nothing new</LightButton>
          </>
        ) : (
          <>
            <LightButton onClick={answer("still")}>Still on it</LightButton>
            <LightButton onClick={answer("done")}>Done</LightButton>
            <LightButton onClick={answer("dropped")}>Dropped it</LightButton>
          </>
        )}
      </div>
    </section>
  );
}

function LightButton(props: React.ComponentProps<typeof Button>) {
  return <Button variant="outline" className="h-11 px-4 text-base text-foreground" {...props} />;
}
