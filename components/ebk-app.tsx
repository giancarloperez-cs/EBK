"use client";

import { AboutScreen } from "@/components/screens/about";
import { ExperiencesScreen } from "@/components/screens/experiences";
import { NextMoveScreen, NoMovesScreen } from "@/components/screens/next-move";
import { StartScreen } from "@/components/screens/start";
import { TracksScreen } from "@/components/screens/tracks";
import { content } from "@/lib/content";
import { EMPTY_PROGRESS, updateProgress, useProgress, type ScreenName } from "@/lib/progress";
import { rankTracks, recommend } from "@/lib/recommend";

/** Today on the student's phone, as YYYY-MM-DD. */
function getToday(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function toggle<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((other) => other !== item) : [...list, item];
}

const goTo = (screen: ScreenName) => () => updateProgress({ screen });

export function EbkApp() {
  const progress = useProgress();
  if (!progress) return null;

  const { screen, grade, barriers, experienceIds, doneIds, rejectedIds } = progress;

  if (screen === "start" || (screen !== "about" && !grade)) {
    return <StartScreen onNext={goTo("about")} />;
  }

  if (screen === "about" || !grade) {
    return (
      <AboutScreen
        grade={grade}
        barriers={barriers}
        onGrade={(id) => updateProgress({ grade: id })}
        onBarrier={(id) => updateProgress({ barriers: toggle(barriers, id) })}
        onBack={goTo("start")}
        onNext={goTo("experiences")}
      />
    );
  }

  const rankedTracks = rankTracks(experienceIds, content);

  // Also catches saved taps that no longer match anything in content.json.
  if (screen === "experiences" || rankedTracks.length === 0) {
    const knownIds = content.experiences.map(({ id }) => id);
    return (
      <ExperiencesScreen
        experiences={content.experiences}
        selectedIds={experienceIds.filter((id) => knownIds.includes(id))}
        onToggle={(id) => updateProgress({ experienceIds: toggle(experienceIds, id) })}
        onBack={goTo("about")}
        onNext={goTo("tracks")}
      />
    );
  }

  if (screen === "tracks") {
    return (
      <TracksScreen
        rankedTracks={rankedTracks}
        onBack={goTo("experiences")}
        onNext={goTo("next-move")}
      />
    );
  }

  const student = { grade, barriers, experienceIds, doneIds, rejectedIds };
  const recommendation = recommend(student, content, getToday());

  if (!recommendation) {
    return (
      <NoMovesScreen
        onChange={goTo("about")}
        onStartOver={() => updateProgress(EMPTY_PROGRESS)}
        onBack={goTo("tracks")}
      />
    );
  }

  const { id } = recommendation.move;
  return (
    <NextMoveScreen
      key={id}
      recommendation={recommendation}
      onDone={() => updateProgress({ doneIds: [...doneIds, id] })}
      onReject={() => updateProgress({ rejectedIds: [...rejectedIds, id] })}
      onBack={goTo("tracks")}
    />
  );
}
