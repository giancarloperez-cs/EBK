"use client";

import { Dashboard } from "@/components/dashboard";
import { Onboarding } from "@/components/onboarding";
import { useProgress } from "@/lib/progress";
import { toStudent } from "@/lib/student";

export function Home() {
  const progress = useProgress();
  if (!progress) return null;

  const student = toStudent(progress);
  if (progress.step !== "done" || !student) return <Onboarding progress={progress} />;
  return <Dashboard progress={progress} student={student} />;
}
