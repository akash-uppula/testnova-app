"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { api, paths, type RevisionResponse } from "@/lib/api-client";
import type { RevisionDto } from "@/lib/types";
import { useLanguage, useText } from "./language";
import { ErrorNote, Loading } from "./ui";
import { useAction, useApi } from "./use-api";

/** crypto.randomUUID is missing when a phone opens the app over plain http. */
function newId() {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return [h.slice(0, 8), h.slice(8, 12), h.slice(12, 16), h.slice(16, 20), h.slice(20)].join("-");
}

export function RevisionView({ itemId }: { itemId?: string }) {
  const tx = useText();
  const lang = useLanguage();
  const { data, error, loading, reload } = useApi<RevisionResponse>(paths.revision);
  const [message, setMessage] = useState("");
  const wake = useAction();
  const day = (iso: string) => new Date(iso).toLocaleDateString(lang, { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

  if (!data) {
    return error
      ? <ErrorNote message={`${tx("Revision did not load.")} ${error.message}`} onRetry={reload} busy={loading} />
      : <Loading label={tx("Loading")} />;
  }
  const due = [...data.overdue, ...data.today];
  const current = data.left_today > 0 ? (due.find((d) => d.id === itemId) ?? due[0]) : undefined;
  const list = (title: string, items: RevisionDto[], note: (i: RevisionDto) => string) =>
    items.length > 0 && (
      <section>
        <h2 className="mb-3">{title} ({items.length})</h2>
        <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
          {items.map((i) => (
            <li key={i.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <span className="font-medium">{i.title}</span>
              <span className="flex items-center gap-3 text-muted">
                {note(i)}
                {i.snoozed_until && (
                  <button type="button" className="btn" disabled={wake.busy} onClick={async () => { if (await wake.run(() => api.snoozeRevision(i.id, null))) reload(); }}>
                    {tx("Bring back now")}
                  </button>
                )}
              </span>
            </li>
          ))}
        </ul>
      </section>
    );

  return (
    <div className="space-y-8">
      <div>
        <h1>{tx("Revision")}</h1>
        <p className="mt-2 max-w-prose text-muted">
          {tx("Topics come back after 1, 3, 7 and 21 days while you remember them, and the next day when you do not.")}
        </p>
      </div>
      <p role="status" className="text-brand">{message}</p>
      {current ? (
        <Recall
          key={current.id} item={current}
          onDone={(dueAt) => { setMessage(tx("Saved. {title} comes back on {day}.", { title: current.title, day: day(dueAt) })); reload(); }}
        />
      ) : (
        <section className="card">
          <h2>{due.length ? tx("You have reached today's limit of {n}", { n: data.daily_limit }) : tx("Nothing is due today")}</h2>
          <p className="mt-1 text-muted">{tx("Topics you study or get wrong in a test are added here.")}</p>
        </section>
      )}
      {wake.error && <ErrorNote message={wake.error} />}
      {list(tx("Overdue"), data.overdue.filter((i) => i !== current), (i) => tx("Was due {day}", { day: day(i.due_at) }))}
      {list(tx("Due today"), data.today.filter((i) => i !== current), () => "")}
      {list(tx("Upcoming"), data.upcoming, (i) => day(i.due_at))}
      {list(tx("Snoozed"), data.snoozed, (i) => tx("Back on {time}", { time: new Date(i.snoozed_until!).toLocaleString(lang, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) }))}
    </div>
  );
}

/** Asks first and shows the notes only afterwards. */
function Recall({ item, onDone }: { item: RevisionDto; onDone: (dueAt: string) => void }) {
  const tx = useText();
  const [open, setOpen] = useState(false);
  const eventId = useRef<string>(undefined);
  const action = useAction();
  const answer = (remembered: boolean) => action.run(async () => {
    eventId.current ??= newId(); // The same ID is sent again on a retry.
    onDone((await api.review({ item_id: item.id, event_id: eventId.current, remembered })).due_at);
  });
  return (
    <section className="card space-y-4">
      {item.is_demo && <span className="tag tag-due">{tx("Sample data")}</span>}
      <h2 className="text-xl">{item.title}</h2>
      <p>{tx("Say or write what you remember about this topic before you look.")}</p>
      {!open ? (
        <button type="button" className="btn btn-primary" onClick={() => setOpen(true)}>{tx("Show the notes")}</button>
      ) : (
        <>
          <p className="max-w-prose rounded-lg bg-tint p-4">{item.summary ?? tx("There are no notes for this topic yet. Check it against your own notes.")}</p>
          <p><Link className="link" href={`/topics/${encodeURIComponent(item.node_id)}?from=/revision`}>{tx("Open the topic")}</Link></p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" disabled={action.busy} onClick={() => answer(true)}>{tx("I remembered it")}</button>
            <button type="button" className="btn" disabled={action.busy} onClick={() => answer(false)}>{tx("I did not remember it")}</button>
          </div>
        </>
      )}
      {action.error && <ErrorNote message={`${tx("Not saved.")} ${action.error}`} />}
    </section>
  );
}
