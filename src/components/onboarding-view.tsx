"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, paths, type SettingsResponse } from "@/lib/api-client";
import { GoalForm } from "./goal-form";
import { StartQuizButton } from "./start-quiz-button";
import { ErrorNote, Loading } from "./ui";
import { useAction, useApi } from "./use-api";
import { useText } from "./language";

export function OnboardingView() {
  const tx = useText();
  const router = useRouter();
  const { data, error, loading, reload } = useApi<SettingsResponse>(paths.settings);
  const [saved, setSaved] = useState<SettingsResponse | null>(null);
  const skip = useAction();

  if (!data) {
    return error
      ? <ErrorNote message={`${tx("Your details did not load.")} ${error.message}`} onRetry={reload} busy={loading} />
      : <Loading label={tx("Loading your details")} />;
  }

  const current = saved ?? data;
  if (!current.onboarded) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h1>{tx("Set your goal")}</h1>
          <p className="mt-2 text-muted">{tx("This decides which syllabus and questions you see. You can change it later in Settings.")}</p>
        </div>
        <GoalForm initial={current} submitLabel={tx("Save and continue")} onSaved={setSaved} />
      </div>
    );
  }

  const { state } = current.diagnostic;
  const exam = current.exams.find((e) => e.id === current.settings?.exam_id)?.name;
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div role="status">
        <p className="text-brand">{tx("Your goal is saved: {exam}.", { exam: tx(exam ?? "") })}</p>
      </div>
      <div>
        <h1>{tx("See what you already know")}</h1>
        <p className="mt-2 text-muted">
          {tx("Five questions from different chapters, with no time limit. Your answers help choose your first topic. You can stop and come back.")}
        </p>
      </div>
      <div className="flex flex-wrap items-start gap-3">
        <StartQuizButton primary from="/today" label={state === "in_progress" ? tx("Resume quiz") : tx("Start quiz")} />
        <button
          type="button" className="btn" disabled={skip.busy}
          onClick={() => skip.run(async () => {
            await api.saveSettings({ diagnostic_skipped: true });
            router.push("/today");
          })}
        >
          {skip.busy ? tx("Skipping…") : tx("Skip for now")}
        </button>
      </div>
      {skip.error && <ErrorNote message={skip.error} />}
      {current.starter_task && (
        <p className="text-muted">
          {tx("If you skip, your first task will be {title}, {m} minutes. You can change it on Today.", { title: current.starter_task.title, m: current.starter_task.minutes })}
        </p>
      )}
    </div>
  );
}
