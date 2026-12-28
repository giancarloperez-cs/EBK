import { Choice } from "@/components/choice";
import { ProfileAreas } from "@/components/profile-areas";
import { Screen } from "@/components/screen";
import { Button } from "@/components/ui/button";
import type { Profile } from "@/lib/profile";
import { GRADES } from "@/lib/progress";
import type { Answers, Content, Grade, Need } from "@/lib/types";

const NEED_LABELS: Record<Need, string> = {
  money: "Can cover some costs",
  rides: "Can get a ride",
  time: "Can make time",
  family: "Can be away from home",
};

type MainProps = {
  content: Content;
  profile: Profile;
  grade: Grade | null;
  experienceIds: string[];
  longIds: string[];
  needAnswers: Answers;
  classAnswers: Answers;
  onExperience: (id: string) => void;
  onLong: (id: string) => void;
  onGrade: (grade: Grade) => void;
  onNeed: (need: Need, answer: boolean) => void;
  onClass: (id: string, answer: boolean) => void;
  onBack: () => void;
  card: React.ReactNode;
};

export function MainScreen(props: MainProps) {
  const { content, profile, grade, experienceIds, longIds, needAnswers, classAnswers } = props;
  const askedNeeds = (Object.keys(NEED_LABELS) as Need[]).filter((n) => needAnswers[n] !== undefined);
  const askedClasses = content.classes.filter(({ id }) => classAnswers[id] !== undefined);

  return (
    <Screen
      title="What do you already do?"
      tag={content.experiences.find((e) => e.tag)?.tag}
      onBack={props.onBack}
      pinned={<ProfileAreas areas={content.areas} profile={profile} />}
      footer={props.card}
    >
      <p className="text-muted-foreground">
        Tap all that apply. Everyday things count. If you’ve stuck with one for a year or more, tap
        “1+ year” too.
      </p>
      <div className="flex flex-col gap-2">
        {content.experiences.map(({ id, label }) => {
          const selected = experienceIds.includes(id);
          const long = longIds.includes(id);
          return (
            <div key={id} className="flex gap-2">
              <Choice label={label} selected={selected} onTap={() => props.onExperience(id)} />
              {selected && (
                <Button
                  variant="outline"
                  aria-pressed={long}
                  aria-label={`${label}: 1+ year`}
                  onClick={() => props.onLong(id)}
                  className={`h-auto min-h-12 px-3 text-base ${long ? "border-primary bg-accent text-accent-foreground" : ""}`}
                >
                  {long && "✓ "}1+ year
                </Button>
              )}
            </div>
          );
        })}
      </div>

      {grade && (
        <section aria-labelledby="answers-title" className="flex flex-col gap-3">
          <h2 id="answers-title" className="text-lg font-medium">
            Change your answers
          </h2>
          <div role="group" aria-label="Grade" className="grid grid-cols-4 gap-2">
            {GRADES.map((g) => (
              <Button
                key={g}
                variant={g === grade ? "default" : "outline"}
                aria-pressed={g === grade}
                onClick={() => props.onGrade(g)}
                className="h-12 text-base"
              >
                {g}th
              </Button>
            ))}
          </div>
          {askedNeeds.map((need) => (
            <Choice
              key={need}
              label={NEED_LABELS[need]}
              selected={needAnswers[need] === true}
              onTap={() => props.onNeed(need, !needAnswers[need])}
            />
          ))}
          {askedClasses.map(({ id, name }) => (
            <Choice
              key={id}
              label={`Have taken ${name}`}
              selected={classAnswers[id] === true}
              onTap={() => props.onClass(id, !classAnswers[id])}
            />
          ))}
        </section>
      )}
    </Screen>
  );
}
