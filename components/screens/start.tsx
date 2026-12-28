import { BigButton, Screen } from "@/components/screen";

export function StartScreen({ onNext }: { onNext: () => void }) {
  return (
    <Screen title="EBK" footer={<BigButton onClick={onNext}>Start</BigButton>}>
      <p className="text-2xl leading-snug">
        The unwritten rules of getting into college, one move at a time.
      </p>
    </Screen>
  );
}
