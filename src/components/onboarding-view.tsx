"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, paths, type SettingsResponse } from "@/lib/api-client";
import { GoalForm } from "./goal-form";
import { StartQuizButton } from "./start-quiz-button";
import { ErrorNote, Loading } from "./ui";
import { useAction, useApi } from "./use-api";

export function OnboardingView() {
  const router = useRouter();
  const { data, error, loading, reload } = useApi<SettingsResponse>(paths.settings);
  const [saved, setSaved] = useState<SettingsResponse | null>(null);
  const skip = useAction();

  if (!data) {
    return error
      ? <ErrorNote message={`Your details did not load. ${error.message}`} onRetry={reload} busy={loading} />
      : <Loading label="Loading your details" />;
  }

  const current = saved ?? data;
  if (!current.onboarded) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h1>Set your goal</h1>
          <p className="mt-2 text-muted">This decides which syllabus and questions you see. You can change it later in Settings.</p>
        </div>
        <GoalForm initial={current} submitLabel="Save and continue" onSaved={(s) => { setSaved(s); router.refresh(); }} />
      </div>
    );
  }

  const { state } = current.diagnostic;
  const exam = current.exams.find((e) => e.id === current.settings?.exam_id)?.name;
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div role="status">
        <p className="text-brand">Your goal is saved: {exam}.</p>
      </div>
      <div>
        <h1>See what you already know</h1>
        <p className="mt-2 text-muted">
          Up to five questions on Fundamental Rights, with no time limit. Your answers help choose your first topic. You can stop and come back.
        </p>
      </div>
      <div className="flex flex-wrap items-start gap-3">
        <StartQuizButton primary from="/today" label={state === "in_progress" ? "Resume quiz" : "Start quiz"} />
        <button
          type="button" className="btn" disabled={skip.busy}
          onClick={() => skip.run(async () => {
            await api.saveSettings({ diagnostic_skipped: true });
            router.push("/today");
          })}
        >
          {skip.busy ? "Skipping…" : "Skip for now"}
        </button>
      </div>
      {skip.error && <ErrorNote message={skip.error} />}
      {current.starter_task && (
        <p className="text-muted">
          If you skip, your first task will be {current.starter_task.title}, {current.starter_task.minutes} minutes. You can change it on Today.
        </p>
      )}
    </div>
  );
}
