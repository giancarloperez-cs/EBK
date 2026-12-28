import { Choice } from "@/components/choice";
import { Screen } from "@/components/screen";
import type { Goal } from "@/lib/types";

type GoalProps = {
  goals: Goal[];
  selectedId: string | null;
  onPick: (id: string) => void;
  onBack: () => void;
};

/** Picking a goal moves straight on, so there is no Next button. */
export function GoalScreen({ goals, selectedId, onPick, onBack }: GoalProps) {
  return (
    <Screen
      title="What do you want to study?"
      tag={goals.find((goal) => goal.tag)?.tag}
      onBack={onBack}
    >
      <div className="flex flex-col gap-3">
        {goals.map(({ id, name }) => (
          <Choice key={id} label={name} selected={selectedId === id} onTap={() => onPick(id)} />
        ))}
      </div>
    </Screen>
  );
}
