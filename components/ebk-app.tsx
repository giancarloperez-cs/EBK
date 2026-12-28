"use client";

import { MoveCard } from "@/components/move-card";
import { GoalScreen } from "@/components/screens/goal";
import { MainScreen } from "@/components/screens/main";
import { MoveScreen } from "@/components/screens/move";
import { StartScreen } from "@/components/screens/start";
import { content } from "@/lib/content";
import { buildProfile } from "@/lib/profile";
import { EMPTY_PROGRESS, updateProgress, useProgress, type ScreenName } from "@/lib/progress";
import { recommend } from "@/lib/recommend";
import type { Grade, Need } from "@/lib/types";

/** Today on the student's phone, as YYYY-MM-DD. */
function getToday(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function toggle(list: string[], item: string): string[] {
  return list.includes(item) ? list.filter((other) => other !== item) : [...list, item];
}

const goTo = (screen: ScreenName) => () => updateProgress({ screen });

export function EbkApp() {
  const progress = useProgress();
  if (!progress) return null;

  const { screen, grade, experienceIds, longIds, needAnswers, classAnswers } = progress;
  const { doneIds, rejectedIds } = progress;
  // Ignores a saved goal that is no longer in content.json.
  const goalId = content.goals.find(({ id }) => id === progress.goalId)?.id;

  if (screen === "start") return <StartScreen onNext={goTo("goal")} />;

  if (screen === "goal" || !goalId) {
    return (
      <GoalScreen
        goals={content.goals}
        selectedId={goalId ?? null}
        onPick={(id) => updateProgress({ goalId: id, screen: "main" })}
        onBack={goTo("start")}
      />
    );
  }

  const recommendation = grade
    ? recommend({ ...progress, goalId, grade }, content, getToday())
    : null;

  if (screen === "move" && recommendation?.kind === "move") {
    const { move, reason } = recommendation;
    // Both go back to the main screen, where the profile and next card update.
    return (
      <MoveScreen
        move={move}
        reason={reason}
        onDone={() => updateProgress({ doneIds: [...doneIds, move.id], screen: "main" })}
        onReject={() => updateProgress({ rejectedIds: [...rejectedIds, move.id], screen: "main" })}
        onBack={goTo("main")}
      />
    );
  }

  const setGrade = (g: Grade) => updateProgress({ grade: g });
  const setNeed = (need: Need, answer: boolean) =>
    updateProgress({ needAnswers: { ...needAnswers, [need]: answer } });
  const setClass = (id: string, answer: boolean) =>
    updateProgress({ classAnswers: { ...classAnswers, [id]: answer } });

  return (
    <MainScreen
      content={content}
      profile={buildProfile(progress, content)}
      grade={grade}
      experienceIds={experienceIds}
      longIds={longIds}
      needAnswers={needAnswers}
      classAnswers={classAnswers}
      onExperience={(id) =>
        updateProgress({
          experienceIds: toggle(experienceIds, id),
          longIds: longIds.filter((other) => other !== id),
        })
      }
      onLong={(id) => updateProgress({ longIds: toggle(longIds, id) })}
      onGrade={setGrade}
      onNeed={setNeed}
      onClass={setClass}
      onBack={goTo("goal")}
      card={
        <MoveCard
          grade={grade}
          recommendation={recommendation}
          classes={content.classes}
          onGrade={setGrade}
          onNeed={setNeed}
          onClass={setClass}
          onOpen={goTo("move")}
          onStartOver={() => updateProgress(EMPTY_PROGRESS)}
        />
      }
    />
  );
}
