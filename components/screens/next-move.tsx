import { BigButton, Screen } from "@/components/screen";
import type { Recommendation } from "@/lib/recommend";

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

type NextMoveProps = {
  recommendation: Recommendation;
  onDone: () => void;
  onReject: () => void;
  onBack: () => void;
};

export function NextMoveScreen({ recommendation, onDone, onReject, onBack }: NextMoveProps) {
  const { move, reason } = recommendation;
  return (
    <Screen
      title={move.title}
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
      <dl className="flex flex-col gap-4 pb-6">
        <Fact label="Why it matters">{move.why}</Fact>
        <Fact label="First step">{move.firstStep}</Fact>
        <Fact label="Time needed">{move.timeNeeded}</Fact>
        {move.deadline && <Fact label="Deadline">SAMPLE: {formatDate(move.deadline)}</Fact>}
        <Fact label="Why you’re seeing this">{reason}</Fact>
        <Fact label="Last checked">SAMPLE: {formatDate(move.lastChecked)}</Fact>
      </dl>
    </Screen>
  );
}

type NoMovesProps = { onChange: () => void; onStartOver: () => void; onBack: () => void };

export function NoMovesScreen({ onChange, onStartOver, onBack }: NoMovesProps) {
  return (
    <Screen
      title="No moves left for now"
      onBack={onBack}
      footer={
        <>
          <BigButton onClick={onChange}>Change my answers</BigButton>
          <BigButton variant="outline" onClick={onStartOver}>
            Clear everything and start over
          </BigButton>
        </>
      }
    >
      <p className="text-lg text-muted-foreground">
        You’ve been through every move that fits your answers. Changing what you tapped may bring up
        more.
      </p>
    </Screen>
  );
}
