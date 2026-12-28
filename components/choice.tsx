import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";

type ChoiceProps = { label: string; selected: boolean; onTap: () => void };

export function Choice({ label, selected, onTap }: ChoiceProps) {
  return (
    <Button
      variant={selected ? "default" : "outline"}
      aria-pressed={selected}
      onClick={onTap}
      className="h-auto min-h-12 w-full min-w-0 shrink justify-between px-4 py-3 text-left text-base whitespace-normal"
    >
      {label}
      <Check aria-hidden className={selected ? "" : "invisible"} />
    </Button>
  );
}
