import { Button } from "@/components/ui/button";

export type CheckInAnswer = "did" | "still" | "dropped";
type CheckInProps = { name: string; onAnswer: (answer: CheckInAnswer) => void };

export function CheckIn({ name, onAnswer }: CheckInProps) {
  return (
    <section
      aria-labelledby="check-in-title"
      className="flex flex-wrap items-center gap-x-8 gap-y-3 border-b pb-5"
    >
      <h2 id="check-in-title" className="text-xl font-bold">
        How’s it going with {name}?
      </h2>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => onAnswer("did")}>
          Did it
        </Button>
        <Button variant="outline" onClick={() => onAnswer("still")}>
          Still on it
        </Button>
        <Button variant="outline" onClick={() => onAnswer("dropped")}>
          Dropped it
        </Button>
      </div>
    </section>
  );
}
