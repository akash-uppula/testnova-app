"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, paths, type HomeResponse } from "@/lib/api-client";
import { fitPlan } from "@/lib/plan";
import type { TaskItem } from "@/lib/types";
import { StartQuizButton } from "./start-quiz-button";
import { TopicForm } from "./topic-form";
import { useText } from "./language";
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
  const tx = useText();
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
        <h1>{tx("Today")}</h1>
        {error
          ? <ErrorNote message={`${tx("Your tasks did not load, so we cannot show what is pending.")} ${error.message}`} onRetry={reload} busy={loading} />
          : <Loading label={tx("Loading your tasks")} />}
      </div>
    );
  }

  const snooze = async (t: TaskItem, until: string | null) => {
    if (await action.run(() => (t.source === "revision" ? api.snoozeRevision(t.id, until) : api.snoozeTask(t.id, until)))) reload();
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
          <h1>{tx("Today")}</h1>
          <p className="mt-1 text-muted">
            {tx(data.exam.name)} · {tx("{p} min planned and {d} min done, of your {g} min a day", { p: data.planned_minutes, d: data.done_minutes, g: data.daily_goal_minutes })}
          </p>
          <div className="mt-2 h-2 w-56 overflow-hidden rounded-full bg-line" aria-hidden>
            <div
              className="h-full rounded-full bg-brand"
              style={{ width: `${Math.min(100, Math.round(((data.planned_minutes + data.done_minutes) / Math.max(1, data.daily_goal_minutes)) * 100))}%` }}
            />
          </div>
        </div>
        {data.items.length > 0 && (
          <fieldset>
            <legend className="mb-1 text-sm text-muted">{tx("Time you have now")}</legend>
            <div className="flex gap-1.5">
              {[null, 30, 15, 5].map((m) => (
                <label key={m ?? "all"} className="choice min-h-10 px-3 py-1.5 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand">
                  <input type="radio" name="limit" className="sr-only" checked={limit === m} onChange={() => setLimit(m)} />
                  {m ? tx("{m} min", { m }) : tx("Full list")}
                </label>
              ))}
            </div>
          </fieldset>
        )}
      </div>

      {error && <ErrorNote message={tx("Could not refresh. This list is from {time} and may be out of date.", { time: clock(fetchedAt) })} onRetry={reload} busy={loading} />}
      {!error && now - fetchedAt > STALE_AFTER && (
        <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-due-tint p-4 text-due">
          <p>{tx("Last updated at {time}.", { time: clock(fetchedAt) })}</p>
          <button type="button" className="btn" onClick={reload} disabled={loading}>{tx("Refresh")}</button>
        </div>
      )}
      {action.error && <ErrorNote message={action.error} />}

      {first ? (
        <FirstAction key={first.item.key} entry={first} examId={data.exam.id} busy={action.busy} onSnooze={snooze} onChanged={reload} />
      ) : (
        <section className="card space-y-4">
          <div>
            <h2>{data.snoozed.length ? tx("Everything pending is snoozed") : tx("Nothing is pending")}</h2>
            <p className="mt-1 text-muted">{tx("Pick a topic to study next.")}</p>
          </div>
          <TopicForm examId={data.exam.id} submitLabel={tx("Add to Today")} onSubmit={add} />
        </section>
      )}

      <TaskList title={tx("Due revision")} entries={section("revision")} examId={data.exam.id} busy={action.busy} onSnooze={snooze} onChanged={reload} />
      <TaskList title={tx("Unfinished tests")} entries={section("attempt")} examId={data.exam.id} busy={action.busy} onSnooze={snooze} onChanged={reload} />
      <TaskList title={tx("Planned study")} entries={section("study")} examId={data.exam.id} busy={action.busy} onSnooze={snooze} onChanged={reload} />

      {plan && plan.deferred.length > 0 && (
        <p className="text-muted">
          {tx("Tasks that do not fit in {m} minutes: {n}. Nothing is removed; choose Full list to see everything.", { m: limit ?? 0, n: plan.deferred.length })}
        </p>
      )}

      {data.practice && !limit && (
        <section>
          <h2 className="mb-3">{tx("Optional practice")}</h2>
          <div className="card flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-medium">{data.practice.title}</p>
              <p className="text-muted">{data.practice.description}</p>
            </div>
            <StartQuizButton from="/today" label={tx("Start quiz")} />
          </div>
        </section>
      )}

      {data.snoozed.length > 0 && (
        <section>
          <h2 className="mb-3">{tx("Snoozed")}</h2>
          <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
            {data.snoozed.map((t) => (
              <li key={t.key} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-medium">{t.title}</p>
                  <p className="text-muted">
                    {tx("Back on {time}", { time: new Date(t.snoozed_until!).toLocaleString(data.language, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) })}
                  </p>
                </div>
                <button type="button" className="btn" disabled={action.busy} onClick={() => snooze(t, null)}>{tx("Bring back now")}</button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {data.items.length > 0 && (
        adding ? (
          <section className="card space-y-4">
            <h2>{tx("Add a topic")}</h2>
            <TopicForm examId={data.exam.id} submitLabel={tx("Add to Today")} onSubmit={add} onCancel={() => setAdding(false)} />
          </section>
        ) : (
          <button type="button" className="btn" onClick={() => setAdding(true)}>{tx("Add a topic")}</button>
        )
      )}
    </div>
  );
}

type Entry = { item: TaskItem; minutes: number; partial: boolean };
type Text = ReturnType<typeof useText>;
const length = (e: Entry, tx: Text) => (e.partial ? tx("First {a} of {b} min", { a: e.minutes, b: e.item.minutes }) : tx("{m} min", { m: e.minutes }));

/** The learner chooses when a task comes back. */
function SnoozePicker({ busy, onPick }: { busy: boolean; onPick: (until: string) => void }) {
  const tx = useText();
  const [customTime, setCustomTime] = useState("");
  return (
    <div className="mt-3 flex w-full flex-wrap items-end gap-2 rounded-xl bg-tint p-3 text-ink">
      <button type="button" className="btn" disabled={busy} onClick={() => onPick(new Date(Date.now() + 3 * 3_600_000).toISOString())}>{tx("In 3 hours")}</button>
      <button type="button" className="btn" disabled={busy} onClick={() => onPick(tomorrowMorning())}>{tx("Tomorrow morning")}</button>
      <label className="flex flex-col text-sm">
        {tx("Pick a date and time")}
        <input type="datetime-local" value={customTime} onChange={(e) => setCustomTime(e.target.value)} className="field mt-1" />
      </label>
      <button type="button" className="btn btn-primary" disabled={busy || !customTime} onClick={() => onPick(new Date(customTime).toISOString())}>{tx("Put off until then")}</button>
    </div>
  );
}

function FirstAction({ entry, examId, busy, onSnooze, onChanged }: {
  entry: Entry; examId: string; busy: boolean;
  onSnooze: (t: TaskItem, until: string) => void; onChanged: () => void;
}) {
  const tx = useText();
  const [editing, setEditing] = useState(false);
  const [snoozing, setSnoozing] = useState(false);
  const t = entry.item;

  if (editing) {
    return (
      <section className="card space-y-4">
        <h2>{tx("Change this task")}</h2>
        <EditTask task={t} examId={examId} onClose={() => setEditing(false)} onChanged={onChanged} />
      </section>
    );
  }
  return (
    <section aria-labelledby="first-action" className="on-brand rounded-2xl bg-brand p-6 text-white sm:p-8">
      <p className="flex flex-wrap items-center gap-2 text-white/85">
        {t.activity === "revision" ? tx("Revise next") : t.activity === "attempt" ? tx("Pick up where you stopped") : tx("Study next")}
        <span aria-hidden>·</span> {length(entry, tx)}
        {t.is_fixture && <span className="tag tag-due">{tx("Sample data")}</span>}
      </p>
      <h2 id="first-action" className="mt-2 text-2xl text-balance sm:text-3xl">{t.title}</h2>
      <p className="mt-2 max-w-prose text-white/90">{t.reason}</p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Link className="btn btn-invert min-w-28" href={t.destination}>{t.activity === "attempt" ? tx("Resume") : tx("Start")}</Link>
        {t.editable && <button type="button" className="btn btn-ghost-invert" onClick={() => setEditing(true)}>{tx("Change")}</button>}
        {t.activity !== "attempt" && (
          <button type="button" className="btn btn-ghost-invert" disabled={busy} onClick={() => setSnoozing((s) => !s)}>
            {tx("Snooze…")}
          </button>
        )}
      </div>
      {snoozing && <SnoozePicker busy={busy} onPick={(until) => onSnooze(t, until)} />}
    </section>
  );
}

type ListProps = { examId: string; busy: boolean; onSnooze: (t: TaskItem, until: string) => void; onChanged: () => void };

function TaskList({ title, entries, ...props }: ListProps & { title: string; entries: Entry[] }) {
  const tx = useText();
  if (!entries.length) return null;
  return (
    <section>
      <h2 className="mb-3">{tx(title)}</h2>
      <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
        {entries.map((e) => <TaskRow key={e.item.key} entry={e} {...props} />)}
      </ul>
    </section>
  );
}

function TaskRow({ entry, examId, busy, onSnooze, onChanged }: ListProps & { entry: Entry }) {
  const tx = useText();
  const [editing, setEditing] = useState(false);
  const [snoozing, setSnoozing] = useState(false);
  const t = entry.item;

  if (editing) {
    return <li className="p-4"><EditTask task={t} examId={examId} onClose={() => setEditing(false)} onChanged={onChanged} /></li>;
  }
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 p-4">
      <div className="min-w-0 flex-1 basis-60">
        <p className="font-medium">{t.title} {t.is_fixture && <span className="tag tag-due">{tx("Sample data")}</span>}</p>
        <p className="text-muted">{length(entry, tx)} · {t.reason}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {t.editable && <button type="button" className="btn" aria-label={`${tx("Change")}: ${t.title}`} onClick={() => setEditing(true)}>{tx("Change")}</button>}
        {t.activity !== "attempt" && (
          <button type="button" className="btn" disabled={busy} aria-expanded={snoozing} aria-label={`${tx("Snooze…")} ${t.title}`} onClick={() => setSnoozing((s) => !s)}>
            {tx("Snooze…")}
          </button>
        )}
        <Link className="btn" href={t.destination} aria-label={`${t.activity === "attempt" ? tx("Resume") : tx("Start")}: ${t.title}`}>{t.activity === "attempt" ? tx("Resume") : tx("Start")}</Link>
      </div>
      {snoozing && <SnoozePicker busy={busy} onPick={(until) => onSnooze(t, until)} />}
    </li>
  );
}

function EditTask({ task, examId, onClose, onChanged }: { task: TaskItem; examId: string; onClose: () => void; onChanged: () => void }) {
  const tx = useText();
  return (
    <TopicForm
      examId={examId} initial={{ node_id: task.node_id!, minutes: task.minutes }} submitLabel={tx("Save task")} onCancel={onClose}
      onSubmit={async (v) => { await api.editTask(task.id, v); onClose(); onChanged(); }}
    />
  );
}
