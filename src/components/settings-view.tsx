"use client";

import Link from "next/link";
import { useState } from "react";
import { paths, type SettingsResponse } from "@/lib/api-client";
import { GoalForm } from "./goal-form";
import { StartQuizButton } from "./start-quiz-button";
import { ErrorNote, Loading } from "./ui";
import { useApi } from "./use-api";
import { useText } from "./language";

export function SettingsView() {
  const tx = useText();
  const { data, error, loading, reload } = useApi<SettingsResponse>(paths.settings);
  const [saved, setSaved] = useState<SettingsResponse | null>(null);

  if (!data) {
    return error
      ? <ErrorNote message={`${tx("Settings did not load.")} ${error.message}`} onRetry={reload} busy={loading} />
      : <Loading label={tx("Loading settings")} />;
  }
  const { diagnostic } = saved ?? data;

  return (
    <div className="max-w-2xl space-y-8">
      <h1>{tx("Settings")}</h1>
      <GoalForm initial={data} submitLabel={tx("Save changes")} onSaved={setSaved} />
      <p role="status" className="text-brand">{saved ? tx("Your changes are saved.") : ""}</p>
      <section className="border-t border-line pt-6">
        <h2>{tx("Starting quiz")}</h2>
        <p className="mb-4 mt-1 text-muted">
          {diagnostic.state === "submitted" && tx("You have finished the quiz for your current exam.")}
          {diagnostic.state === "in_progress" && tx("You have a quiz in progress. Your answers are saved.")}
          {diagnostic.state === "skipped" && tx("You skipped the quiz. You can still take it.")}
          {diagnostic.state === "not_started" && tx("You have not taken the quiz for your current exam.")}
        </p>
        {diagnostic.state === "submitted" ? (
          <div className="flex flex-wrap gap-3">
            <Link className="btn" href={`/diagnostic/${diagnostic.attempt_id}?from=/settings`}>{tx("See last result")}</Link>
            <StartQuizButton from="/settings" label={tx("Take another quiz")} />
          </div>
        ) : (
          <StartQuizButton from="/settings" label={diagnostic.state === "in_progress" ? tx("Resume quiz") : tx("Start quiz")} />
        )}
      </section>
    </div>
  );
}
