import { BigButton, Screen } from "@/components/screen";
import type { Move } from "@/lib/types";

/** Turns "2027-03-01" into "March 1, 2027" without shifting time zones. */
function formatDate(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", { dateStyle: "long" });
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
      <dd className="text-lg">{children}</dd>
    </div>
  );
}

type MoveProps = {
  move: Move;
  reason: string;
  onDone: () => void;
  onReject: () => void;
  onBack: () => void;
};

export function MoveScreen({ move, reason, onDone, onReject, onBack }: MoveProps) {
  return (
    <Screen
      title={move.title}
      tag={move.tag}
      onBack={onBack}
      footer={
        <>
          <BigButton onClick={onDone}>Did it</BigButton>
          <div className="grid grid-cols-2 gap-3">
            <BigButton variant="outline" disabled>
              Stuck (soon)
            </BigButton>
            <BigButton variant="outline" onClick={onReject}>
              Not for me
            </BigButton>
          </div>
        </>
      }
    >
      <section
        aria-labelledby="insider-title"
        className="flex flex-col gap-3 rounded-xl border-l-4 border-primary bg-accent p-4 text-accent-foreground"
      >
        <h2 id="insider-title" className="text-sm font-semibold">
          The unwritten rule
        </h2>
        <p className="text-xl leading-snug font-medium">{move.insider.rule}</p>
        <h3 className="text-sm font-semibold">Why nobody tells you</h3>
        <p className="text-lg leading-snug">{move.insider.whyNobodyTellsYou}</p>
      </section>
      <dl className="flex flex-col gap-4">
        <Fact label="First step">{move.firstStep}</Fact>
        <Fact label="Time needed">{move.timeNeeded}</Fact>
        {move.deadline && <Fact label="Deadline">{formatDate(move.deadline)}</Fact>}
        <Fact label="Why it matters">{move.why}</Fact>
        <Fact label="Why you’re seeing this">{reason}</Fact>
        <Fact label="Last checked">{formatDate(move.lastChecked)}</Fact>
      </dl>
    </Screen>
  );
}
