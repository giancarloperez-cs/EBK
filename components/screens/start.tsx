import { BigButton, Screen } from "@/components/screen";

export function StartScreen({ onNext }: { onNext: () => void }) {
  return (
    <Screen title="EBK" footer={<BigButton onClick={onNext}>Start</BigButton>}>
      <p className="text-xl text-muted-foreground">
        Tap in what you’ve already done and get one next move for college or work.
      </p>
    </Screen>
  );
}
