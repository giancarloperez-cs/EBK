import { Choice } from "@/components/choice";
import { BigButton, Screen } from "@/components/screen";
import type { Experience } from "@/lib/types";

type ExperiencesProps = {
  experiences: Experience[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  onBack: () => void;
  onNext: () => void;
};

export function ExperiencesScreen({
  experiences,
  selectedIds,
  onToggle,
  onBack,
  onNext,
}: ExperiencesProps) {
  const ready = selectedIds.length > 0;
  return (
    <Screen
      title="What have you done?"
      onBack={onBack}
      footer={
        <BigButton disabled={!ready} onClick={onNext}>
          {ready ? "See my tracks" : "Tap at least one to go on"}
        </BigButton>
      }
    >
      <p className="text-muted-foreground">Tap all that apply. Everyday things count.</p>
      <div className="flex flex-col gap-2 pb-6">
        {experiences.map(({ id, label }) => (
          <Choice
            key={id}
            label={label}
            selected={selectedIds.includes(id)}
            onTap={() => onToggle(id)}
          />
        ))}
      </div>
    </Screen>
  );
}
