"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, paths, type HomeResponse } from "@/lib/api-client";
import { fitPlan } from "@/lib/plan";
import type { TaskItem } from "@/lib/types";
import { StartQuizButton } from "./start-quiz-button";
import { TopicForm } from "./topic-form";
import { ErrorNote, Loading } from "./ui";
import { useAction, useApi } from "./use-api";

const STALE_AFTER = 5 * 60_000;
const clock = (ms: number) => new Date(ms).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

function tomorrowMorning() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(5, 0, 0, 0);
  return d.toISOString();
}

export function TodayView() {
  const { data, error, loading, fetchedAt, reload } = useApi<HomeResponse>(paths.home);
  const [limit, setLimit] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  const [now, setNow] = useState(0);
  const action = useAction();

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  if (!data) {
    return (
      <div className="space-y-6">
        <h1>Today</h1>
        {error
          ? <ErrorNote message={`Your tasks did not load, so we cannot show what is pending. ${error.message}`} onRetry={reload} busy={loading} />
          : <Loading label="Loading your tasks" />}
      </div>
    );
  }

  const snooze = async (t: TaskItem, until: string | null) => {
    if (await action.run(() => api.snoozeTask(t.id, until))) reload();
  };
  const plan = limit ? fitPlan(data.items, limit) : null;
  const shown = plan ? plan.included : data.items.map((item) => ({ item, minutes: item.minutes, partial: false }));
  const [first, ...rest] = shown;
  const section = (activity: TaskItem["activity"]) => rest.filter((r) => r.item.activity === activity);
  const add = async (v: { node_id: string; minutes: number }) => {
    await api.addTask(v);
    setAdding(false);
    reload();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1>Today</h1>
          <p className="mt-1 text-muted">
            {data.exam.name} · {data.planned_minutes} of {data.daily_goal_minutes} min planned for today
          </p>
          <div className="mt-2 h-2 w-56 overflow-hidden rounded-full bg-line" aria-hidden>
            <div
              className="h-full rounded-full bg-brand"
              style={{ width: `${Math.min(100, Math.round((data.planned_minutes / Math.max(1, data.daily_goal_minutes)) * 100))}%` }}
            />
          </div>
        </div>
        {data.items.length > 0 && (
          <fieldset>
            <legend className="mb-1 text-sm text-muted">Time you have now</legend>
            <div className="flex gap-1.5">
              {[null, 30, 15, 5].map((m) => (
                <label key={m ?? "all"} className="choice min-h-10 px-3 py-1.5 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand">
                  <input type="radio" name="limit" className="sr-only" checked={limit === m} onChange={() => setLimit(m)} />
                  {m ? `${m} min` : "Full list"}
                </label>
              ))}
            </div>
          </fieldset>
        )}
      </div>

      {error && <ErrorNote message={`Could not refresh. This list is from ${clock(fetchedAt)} and may be out of date.`} onRetry={reload} busy={loading} />}
      {!error && now - fetchedAt > STALE_AFTER && (
        <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-due-tint p-4 text-due">
          <p>Last updated at {clock(fetchedAt)}.</p>
          <button type="button" className="btn" onClick={reload} disabled={loading}>Refresh</button>
        </div>
      )}
      {action.error && <ErrorNote message={action.error} />}

      {first ? (
        <FirstAction key={first.item.key} entry={first} examId={data.exam.id} busy={action.busy} onSnooze={snooze} onChanged={reload} />
      ) : (
        <section className="card space-y-4">
          <div>
            <h2>{data.snoozed.length ? "Everything pending is snoozed" : "Nothing is pending"}</h2>
            <p className="mt-1 text-muted">Pick a topic to study next.</p>
          </div>
          <TopicForm examId={data.exam.id} submitLabel="Add to Today" onSubmit={add} />
        </section>
      )}

      <TaskList title="Due revision" entries={section("revision")} examId={data.exam.id} busy={action.busy} onSnooze={snooze} onChanged={reload} />
      <TaskList title="Unfinished tests" entries={section("attempt")} examId={data.exam.id} busy={action.busy} onSnooze={snooze} onChanged={reload} />
      <TaskList title="Planned study" entries={section("study")} examId={data.exam.id} busy={action.busy} onSnooze={snooze} onChanged={reload} />

      {plan && plan.deferred.length > 0 && (
        <p className="text-muted">
          {plan.deferred.length} more {plan.deferred.length === 1 ? "task does" : "tasks do"} not fit in {limit} minutes. Nothing is removed; choose Full list to see everything.
        </p>
      )}

      {data.practice && !limit && (
        <section>
          <h2 className="mb-3">Optional practice</h2>
          <div className="card flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-medium">{data.practice.title}</p>
              <p className="text-muted">{data.practice.description}</p>
            </div>
            <StartQuizButton from="/today" label="Start quiz" />
          </div>
        </section>
      )}

      {data.snoozed.length > 0 && (
        <section>
          <h2 className="mb-3">Snoozed</h2>
          <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
            {data.snoozed.map((t) => (
              <li key={t.key} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-medium">{t.title}</p>
                  <p className="text-muted">
                    Back {new Date(t.snoozed_until!).toLocaleString([], { weekday: "short", hour: "numeric", minute: "2-digit" })}
                  </p>
                </div>
                <button type="button" className="btn" disabled={action.busy} onClick={() => snooze(t, null)}>Bring back now</button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {data.items.length > 0 && (
        adding ? (
          <section className="card space-y-4">
            <h2>Add a topic</h2>
            <TopicForm examId={data.exam.id} submitLabel="Add to Today" onSubmit={add} onCancel={() => setAdding(false)} />
          </section>
        ) : (
          <button type="button" className="btn" onClick={() => setAdding(true)}>Add a topic</button>
        )
      )}
    </div>
  );
}

type Entry = { item: TaskItem; minutes: number; partial: boolean };
const length = (e: Entry) => (e.partial ? `First ${e.minutes} of ${e.item.minutes} min` : `${e.minutes} min`);

function FirstAction({ entry, examId, busy, onSnooze, onChanged }: {
  entry: Entry; examId: string; busy: boolean;
  onSnooze: (t: TaskItem, until: string) => void; onChanged: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [snoozing, setSnoozing] = useState(false);
  const [customTime, setCustomTime] = useState("");
  const t = entry.item;

  if (editing) {
    return (
      <section className="card space-y-4">
        <h2>Change this task</h2>
        <EditTask task={t} examId={examId} onClose={() => setEditing(false)} onChanged={onChanged} />
      </section>
    );
  }
  return (
    <section aria-labelledby="first-action" className="on-brand rounded-2xl bg-brand p-6 text-white sm:p-8">
      <p className="flex flex-wrap items-center gap-2 text-white/85">
        {t.activity === "revision" ? "Revise next" : t.activity === "attempt" ? "Pick up where you stopped" : "Study next"}
        <span aria-hidden>·</span> {length(entry)}
        {t.is_fixture && <span className="tag tag-due">Sample data</span>}
      </p>
      <h2 id="first-action" className="mt-2 text-2xl text-balance sm:text-3xl">{t.title}</h2>
      <p className="mt-2 max-w-prose text-white/90">{t.reason}</p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Link className="btn btn-invert min-w-28" href={t.destination}>{t.activity === "attempt" ? "Resume" : "Start"}</Link>
        {t.editable && <button type="button" className="btn btn-ghost-invert" onClick={() => setEditing(true)}>Change</button>}
        {t.activity !== "attempt" && (
          <button type="button" className="btn btn-ghost-invert" disabled={busy} onClick={() => setSnoozing((s) => !s)}>
            Snooze…
          </button>
        )}
      </div>
      {snoozing && (
        <div className="mt-4 flex flex-wrap items-end gap-2 rounded-xl bg-white/10 p-3">
          <button type="button" className="btn btn-ghost-invert" disabled={busy} onClick={() => onSnooze(t, new Date(Date.now() + 3 * 3_600_000).toISOString())}>
            In 3 hours
          </button>
          <button type="button" className="btn btn-ghost-invert" disabled={busy} onClick={() => onSnooze(t, tomorrowMorning())}>
            Tomorrow morning
          </button>
          <label className="flex flex-col text-sm text-white/90">
            Pick date &amp; time
            <input
              type="datetime-local"
              value={customTime}
              onChange={(e) => setCustomTime(e.target.value)}
              className="mt-1 min-h-10 rounded-lg border border-white/50 bg-white px-2 text-ink"
            />
          </label>
          <button
            type="button" className="btn btn-invert" disabled={busy || !customTime}
            onClick={() => onSnooze(t, new Date(customTime).toISOString())}
          >
            Set snooze
          </button>
        </div>
      )}
    </section>
  );
}

type ListProps = { examId: string; busy: boolean; onSnooze: (t: TaskItem, until: string) => void; onChanged: () => void };

function TaskList({ title, entries, ...props }: ListProps & { title: string; entries: Entry[] }) {
  if (!entries.length) return null;
  return (
    <section>
      <h2 className="mb-3">{title}</h2>
      <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
        {entries.map((e) => <TaskRow key={e.item.key} entry={e} {...props} />)}
      </ul>
    </section>
  );
}

function TaskRow({ entry, examId, busy, onSnooze, onChanged }: ListProps & { entry: Entry }) {
  const [editing, setEditing] = useState(false);
  const t = entry.item;

  if (editing) {
    return <li className="p-4"><EditTask task={t} examId={examId} onClose={() => setEditing(false)} onChanged={onChanged} /></li>;
  }
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 p-4">
      <div className="min-w-0 flex-1 basis-60">
        <p className="font-medium">{t.title} {t.is_fixture && <span className="tag tag-due">Sample data</span>}</p>
        <p className="text-muted">{length(entry)}. {t.reason}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {t.editable && <button type="button" className="btn" aria-label={`Change ${t.title}`} onClick={() => setEditing(true)}>Change</button>}
        {t.activity !== "attempt" && (
          <button type="button" className="btn" disabled={busy} aria-label={`Snooze ${t.title} until tomorrow`} onClick={() => onSnooze(t, tomorrowMorning())}>
            Snooze
          </button>
        )}
        <Link className="btn" href={t.destination} aria-label={`Start ${t.title}`}>Start</Link>
      </div>
    </li>
  );
}

function EditTask({ task, examId, onClose, onChanged }: { task: TaskItem; examId: string; onClose: () => void; onChanged: () => void }) {
  return (
    <TopicForm
      examId={examId} initial={{ node_id: task.node_id!, minutes: task.minutes }} submitLabel="Save task" onCancel={onClose}
      onSubmit={async (v) => { await api.editTask(task.id, v); onClose(); onChanged(); }}
    />
  );
}
