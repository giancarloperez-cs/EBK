"use client";

import { HomeScreen } from "@/components/home/home-screen";
import { Onboarding } from "@/components/onboarding";
import { OpenProgress } from "@/components/open-progress";
import { useProgress } from "@/lib/progress";
import { isProgressCode } from "@/lib/progress-link";
import { toStudent } from "@/lib/student";
import { useHash } from "@/lib/use-hash";

export function Home() {
  const progress = useProgress();
  const hash = useHash();
  if (!progress) return null;

  if (isProgressCode(hash)) {
    return <OpenProgress key={hash} code={hash} hasProgress={progress.majorId !== null} />;
  }
  const student = toStudent(progress);
  if (progress.step !== "done" || !student) return <Onboarding progress={progress} />;
  return <HomeScreen progress={progress} student={student} />;
}
