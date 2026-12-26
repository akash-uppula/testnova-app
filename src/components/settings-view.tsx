"use client";

import Link from "next/link";
import { useState } from "react";
import { paths, type SettingsResponse } from "@/lib/api-client";
import { GoalForm } from "./goal-form";
import { StartQuizButton } from "./start-quiz-button";
import { ErrorNote, Loading } from "./ui";
import { useApi } from "./use-api";

export function SettingsView() {
  const { data, error, loading, reload } = useApi<SettingsResponse>(paths.settings);
  const [saved, setSaved] = useState<SettingsResponse | null>(null);

  if (!data) {
    return error
      ? <ErrorNote message={`Settings did not load. ${error.message}`} onRetry={reload} busy={loading} />
      : <Loading label="Loading settings" />;
  }
  const { diagnostic } = saved ?? data;

  return (
    <div className="max-w-2xl space-y-8">
      <h1>Settings</h1>
      <GoalForm initial={data} submitLabel="Save changes" onSaved={setSaved} />
      <p role="status" className="text-brand">{saved ? "Your changes are saved." : ""}</p>
      <section className="border-t border-line pt-6">
        <h2>Starting quiz</h2>
        <p className="mb-4 mt-1 text-muted">
          {diagnostic.state === "submitted" && "You have finished the quiz for your current exam."}
          {diagnostic.state === "in_progress" && "You have a quiz in progress. Your answers are saved."}
          {diagnostic.state === "skipped" && "You skipped the quiz. You can still take it."}
          {diagnostic.state === "not_started" && "You have not taken the quiz for your current exam."}
        </p>
        {diagnostic.state === "submitted" ? (
          <div className="flex flex-wrap gap-3">
            <Link className="btn" href={`/diagnostic/${diagnostic.attempt_id}?from=/settings`}>See last result</Link>
            <StartQuizButton from="/settings" label="Take another quiz" />
          </div>
        ) : (
          <StartQuizButton from="/settings" label={diagnostic.state === "in_progress" ? "Resume quiz" : "Start quiz"} />
        )}
      </section>
    </div>
  );
}
