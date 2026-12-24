"use client";

import { useState } from "react";
import { api } from "@/lib/api-client";
import { LANGUAGES, LEVELS, type SettingsResponse } from "@/lib/types";
import { ErrorNote } from "./ui";
import { useAction } from "./use-api";

export function GoalForm({ initial, submitLabel, onSaved }: {
  initial: SettingsResponse;
  submitLabel: string;
  onSaved: (s: SettingsResponse) => void;
}) {
  const s = initial.settings;
  const [exam, setExam] = useState(s?.exam_id ?? "");
  const [second, setSecond] = useState(s?.secondary_exam_id ?? "");
  const { busy, error, run } = useAction();

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    await run(async () => {
      onSaved(await api.saveSettings({
        exam_id: exam,
        secondary_exam_id: second && second !== exam ? second : null,
        language: f.get("language") as keyof typeof LANGUAGES,
        level: f.get("level") as keyof typeof LEVELS,
        daily_goal_hours: Number(f.get("hours")),
      }));
    });
  }

  return (
    <form onSubmit={submit} className="space-y-7">
      <fieldset>
        <legend className="label">Which exam are you preparing for?</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {initial.exams.map((e) => (
            <label key={e.id} className="choice">
              <input type="radio" name="exam" value={e.id} required checked={exam === e.id} onChange={() => setExam(e.id)} />
              {e.name}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="label">Where are you starting from?</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {Object.entries(LEVELS).map(([id, label]) => (
            <label key={id} className="choice">
              <input type="radio" name="level" value={id} required defaultChecked={s?.level === id} />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="language">Preferred language</label>
          <select className="field" id="language" name="language" defaultValue={s?.language ?? "en"} aria-describedby="language-help">
            {Object.entries(LANGUAGES).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
          <p id="language-help" className="mt-1.5 text-sm text-muted">Used for topics and questions. Anything not translated yet is shown in English.</p>
        </div>
        <div>
          <label className="label" htmlFor="hours">Study time each day, in hours</label>
          <input className="field" id="hours" name="hours" type="number" min={0.25} max={16} step={0.25} required defaultValue={s?.daily_goal_hours ?? 2} />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="second">Second exam (optional)</label>
        <select className="field sm:max-w-sm" id="second" value={second === exam ? "" : second} onChange={(e) => setSecond(e.target.value)}>
          <option value="">None</option>
          {initial.exams.filter((e) => e.id !== exam).map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
        </select>
      </div>

      {error && <ErrorNote message={`Not saved. ${error}`} />}
      <button className="btn btn-primary w-full sm:w-auto" disabled={busy}>{busy ? "Saving…" : submitLabel}</button>
    </form>
  );
}
