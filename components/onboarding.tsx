import { Choice } from "@/components/choice";
import { Heading } from "@/components/heading";
import { Button } from "@/components/ui/button";
import { content } from "@/lib/content";
import { GRADES, updateProgress, type Progress, type Step } from "@/lib/progress";
import { toStudent } from "@/lib/student";

const TITLES: Record<Exclude<Step, "done">, string> = {
  major: "What do you want to study?",
  grade: "What grade are you in?",
  experiences: "What have you already done?",
};

export function Onboarding({ progress }: { progress: Progress }) {
  const { majorId, grade, experienceIds } = progress;
  // Without a major and grade there is nothing to show yet, so go back for them.
  const saved = progress.step === "done" ? "major" : progress.step;
  const step = saved === "experiences" && !toStudent(progress) ? "major" : saved;
  const number = { major: 1, grade: 2, experiences: 3 }[step];

  const toggle = (id: string) =>
    updateProgress({
      experienceIds: experienceIds.includes(id)
        ? experienceIds.filter((other) => other !== id)
        : [...experienceIds, id],
    });

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-5 pt-4">
      <div className="flex h-11 items-center justify-between">
        {step === "major" ? (
          <span className="text-xl font-bold text-primary">EBK</span>
        ) : (
          <Button
            variant="ghost"
            className="-ml-3 h-11 px-3 text-base"
            onClick={() => updateProgress({ step: step === "grade" ? "major" : "grade" })}
          >
            ← Back
          </Button>
        )}
        <span className="text-sm text-muted-foreground">{number} of 3</span>
      </div>

      <div key={step} className="flex flex-1 flex-col gap-6 pt-6 pb-6">
        <div className="flex flex-col gap-2">
          <Heading>{TITLES[step]}</Heading>
          <p className="text-muted-foreground">
            {step === "major" &&
              "Three quick questions, then we’ll show you real programs, scholarships and classes."}
            {step === "grade" && "This helps us show what’s open to you now."}
            {step === "experiences" && "Tap all that apply. Everyday things count."}
          </p>
        </div>

        <div className={step === "grade" ? "grid grid-cols-2 gap-3" : "flex flex-col gap-3"}>
          {step === "major" &&
            content.majors.map(({ id, name }) => (
              <Choice
                key={id}
                label={name}
                selected={majorId === id}
                onTap={() => updateProgress({ majorId: id, step: "grade" })}
              />
            ))}
          {step === "grade" &&
            GRADES.map((g) => (
              <Choice
                key={g}
                label={`${g}th`}
                selected={grade === g}
                onTap={() => updateProgress({ grade: g, step: "experiences" })}
              />
            ))}
          {step === "experiences" &&
            content.experiences.map(({ id, label }) => (
              <Choice
                key={id}
                label={label}
                selected={experienceIds.includes(id)}
                onTap={() => toggle(id)}
              />
            ))}
        </div>
      </div>

      {step === "experiences" && (
        <div className="sticky bottom-0 -mx-5 border-t bg-background px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <Button
            className="h-12 w-full text-base"
            onClick={() => updateProgress({ step: "done" })}
          >
            {experienceIds.length > 0 ? "Go to my dashboard" : "None of these yet"}
          </Button>
        </div>
      )}
    </main>
  );
}
