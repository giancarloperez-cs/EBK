import { ChevronRight } from "lucide-react";
import { BigButton } from "@/components/screen";
import { Button } from "@/components/ui/button";
import type { Recommendation } from "@/lib/recommend";
import type { Grade, Need, SchoolClass } from "@/lib/types";
import { GRADES } from "@/lib/progress";

const NEED_QUESTIONS: Record<Need, string> = {
  money: "Your next move costs some money. Can you cover that?",
  rides: "Your next move needs a ride. Can you get one?",
  time: "Your next move takes a lot of time. Can you make room for it?",
  family: "Your next move means time away from home. Can your family make that work?",
};

type MoveCardProps = {
  grade: Grade | null;
  /** null until we know the grade. */
  recommendation: Recommendation | null;
  classes: SchoolClass[];
  onGrade: (grade: Grade) => void;
  onNeed: (need: Need, answer: boolean) => void;
  onClass: (id: string, answer: boolean) => void;
  onOpen: () => void;
  onStartOver: () => void;
};

/** The bottom of the main screen: a quick question, or the next move. */
export function MoveCard(props: MoveCardProps) {
  const { grade, recommendation, classes, onGrade, onNeed, onClass, onOpen, onStartOver } = props;

  if (!grade || !recommendation) {
    return (
      <section aria-labelledby="grade-question" className="flex flex-col gap-2">
        <h2 id="grade-question" className="font-medium">
          What grade are you in? Then you’ll see your next move.
        </h2>
        <div className="grid grid-cols-4 gap-2">
          {GRADES.map((g) => (
            <BigButton key={g} variant="outline" onClick={() => onGrade(g)}>
              {g}th
            </BigButton>
          ))}
        </div>
      </section>
    );
  }

  if (recommendation.kind === "ask-need") {
    const { need } = recommendation;
    return <YesNo question={NEED_QUESTIONS[need]} onAnswer={(yes) => onNeed(need, yes)} />;
  }

  if (recommendation.kind === "ask-class") {
    const { classId } = recommendation;
    const name = classes.find(({ id }) => id === classId)?.name;
    return (
      <YesNo
        question={`Are you taking, or have you taken, ${name}?`}
        onAnswer={(yes) => onClass(classId, yes)}
      />
    );
  }

  if (recommendation.kind === "none") {
    return (
      <section className="flex flex-col gap-2">
        <h2 className="font-medium">No moves left for now. Changing your answers may bring up more.</h2>
        <BigButton variant="outline" onClick={onStartOver}>
          Clear everything and start over
        </BigButton>
      </section>
    );
  }

  const { move, area } = recommendation;
  return (
    <Button
      onClick={onOpen}
      className="h-auto w-full justify-between gap-3 rounded-xl px-4 py-3 text-left whitespace-normal"
    >
      <span className="flex flex-col gap-1">
        <span className="text-sm opacity-90">Your next move · {area.name}</span>
        <span className="text-lg leading-snug font-semibold">{move.title}</span>
      </span>
      <ChevronRight aria-hidden className="size-5" />
    </Button>
  );
}

function YesNo({ question, onAnswer }: { question: string; onAnswer: (yes: boolean) => void }) {
  return (
    <section aria-label="Quick question" className="flex flex-col gap-2">
      <h2 className="font-medium">{question}</h2>
      <div className="grid grid-cols-2 gap-2">
        <BigButton variant="outline" onClick={() => onAnswer(true)}>
          Yes
        </BigButton>
        <BigButton variant="outline" onClick={() => onAnswer(false)}>
          No
        </BigButton>
      </div>
    </section>
  );
}

