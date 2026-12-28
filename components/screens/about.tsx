import { Choice } from "@/components/choice";
import { BigButton, Screen } from "@/components/screen";
import type { Barrier, Grade } from "@/lib/types";

const GRADES: { id: Grade; label: string }[] = [
  { id: "9", label: "9th" },
  { id: "10", label: "10th" },
  { id: "11", label: "11th" },
  { id: "12", label: "12th" },
  { id: "college", label: "College" },
];

const BARRIERS: { id: Barrier; label: string }[] = [
  { id: "money", label: "Money" },
  { id: "rides", label: "Rides" },
  { id: "time", label: "Time" },
  { id: "family", label: "Family" },
];

type AboutProps = {
  grade: Grade | null;
  barriers: Barrier[];
  onGrade: (grade: Grade) => void;
  onBarrier: (barrier: Barrier) => void;
  onBack: () => void;
  onNext: () => void;
};

export function AboutScreen({ grade, barriers, onGrade, onBarrier, onBack, onNext }: AboutProps) {
  return (
    <Screen
      title="About you"
      onBack={onBack}
      footer={
        <BigButton disabled={!grade} onClick={onNext}>
          {grade ? "Next" : "Pick your grade to go on"}
        </BigButton>
      }
    >
      <section role="group" aria-labelledby="grade-title" className="flex flex-col gap-3">
        <h2 id="grade-title" className="text-lg font-medium">What grade are you in?</h2>
        <div className="grid grid-cols-2 gap-2">
          {GRADES.map(({ id, label }) => (
            <Choice key={id} label={label} selected={grade === id} onTap={() => onGrade(id)} />
          ))}
        </div>
      </section>
      <section role="group" aria-labelledby="barrier-title" className="flex flex-col gap-3 pb-6">
        <div>
          <h2 id="barrier-title" className="text-lg font-medium">What gets in the way?</h2>
          <p className="text-muted-foreground">Tap all that apply, or skip this.</p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {BARRIERS.map(({ id, label }) => (
            <Choice
              key={id}
              label={label}
              selected={barriers.includes(id)}
              onTap={() => onBarrier(id)}
            />
          ))}
        </div>
      </section>
    </Screen>
  );
}
