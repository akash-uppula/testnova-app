"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, paths, type TestOptions } from "@/lib/api-client";
import { useText } from "./language";
import { ErrorNote, Loading } from "./ui";
import { useAction, useApi } from "./use-api";

const SOURCES: Record<string, string> = { demo: "TestNova demo questions", pyq: "Previous year questions", generated: "Generated questions" };

export function TestsView() {
  const tx = useText();
  const router = useRouter();
  const { data, error, loading, reload } = useApi<TestOptions>(paths.testOptions);
  const mock = useAction();
  const openTest = (id: string) => router.push(`/tests/${id}?from=/tests`);

  if (!data) {
    return error
      ? <ErrorNote message={`${tx("Tests did not load.")} ${error.message}`} onRetry={reload} busy={loading} />
      : <Loading label={tx("Loading")} />;
  }
  const m = data.mock;
  const enough = data.available >= m.questions;
  return (
    <div className="space-y-8">
      <div>
        <h1>{tx("Tests")}</h1>
        <p className="mt-2 max-w-prose text-muted">
          {tx("{exam}: {n} questions you have not seen yet. A question is never asked twice.", { exam: tx(data.exam.name), n: data.available })}
        </p>
      </div>

      {data.open.length > 0 && (
        <section>
          <h2 className="mb-3">{tx("Unfinished tests")}</h2>
          <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
            {data.open.map((o) => (
              <li key={o.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <span className="font-medium">{o.title}</span>
                <Link className="btn" href={`/tests/${o.id}?from=/tests`} aria-label={`${tx("Resume")}: ${o.title}`}>{tx("Resume")}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="card space-y-3">
        <h2>{tx("Mock test")}</h2>
        <p>{tx("{q} questions from different chapters in {m} minutes. The timer keeps running if you leave.", { q: m.questions, m: m.minutes })}</p>
        <p className="text-muted">{tx("Practice marking: +{r} for a right answer, −{w} for a wrong one, 0 for a blank. This is not the official marking.", { r: m.marks_right, w: m.marks_wrong })}</p>
        {!enough && <p className="text-due">{tx("There are not enough new questions left for a mock test.")}</p>}
        <button type="button" className="btn btn-primary" disabled={mock.busy || !enough} onClick={() => mock.run(async () => openTest((await api.startMock()).attempt_id))}>
          {mock.busy ? tx("Opening…") : tx("Start mock test")}
        </button>
        {mock.error && <ErrorNote message={mock.error} />}
      </section>

      {data.topics.length > 0 && <Builder options={data} onStart={openTest} />}
    </div>
  );
}

function Builder({ options, onStart }: { options: TestOptions; onStart: (id: string) => void }) {
  const tx = useText();
  const [picked, setPicked] = useState<string[]>([]);
  const [sources, setSources] = useState(options.sources);
  const [count, setCount] = useState(5);
  const [timed, setTimed] = useState(false);
  const [minutes, setMinutes] = useState(10);
  const [preview, setPreview] = useState<{ key: string; available: number } | null>(null);
  const [accepted, setAccepted] = useState<string | null>(null);
  const check = useAction();
  const start = useAction();

  const key = JSON.stringify([picked, sources]);
  const ready = picked.length > 0 && sources.length > 0;
  const { run } = check;
  useEffect(() => {
    if (!ready) return;
    let current = true;
    const [node_ids, from] = JSON.parse(key) as [string[], string[]];
    void run(async () => {
      const { available } = await api.previewTest({ node_ids, sources: from });
      if (current) setPreview({ key, available });
    });
    return () => { current = false; };
  }, [key, ready, run]);

  const available = ready && preview?.key === key ? preview.available : null;
  const short = available !== null && available > 0 && available < count;
  // Agreement counts only for the exact choice it was given for.
  const agreement = `${key}:${count}`;
  const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const chapters = [...new Set(options.topics.map((t) => t.chapter))];

  return (
    <form
      className="card space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        void start.run(async () => onStart((await api.startPractice({
          node_ids: picked, sources, count, minutes: timed ? minutes : null, accept_fewer: short && accepted === agreement,
        })).attempt_id));
      }}
    >
      <h2>{tx("Make your own test")}</h2>
      <div className="space-y-2">
        <p className="label">{tx("Topics")}</p>
        {chapters.map((c) => {
          const topics = options.topics.filter((t) => t.chapter === c);
          const chosen = topics.filter((t) => picked.includes(t.node_id)).length;
          return (
            <details key={c} className="rounded-lg border border-line px-4">
              <summary className="min-h-11 py-2.5 font-medium">{c} {chosen > 0 && <span className="tag">{tx("Chosen: {n}", { n: chosen })}</span>}</summary>
              <fieldset className="grid gap-x-4 pb-3 sm:grid-cols-2">
                <legend className="sr-only">{c}</legend>
                {topics.map((t) => (
                  <label key={t.node_id} className="flex min-h-11 items-center gap-3">
                    <input type="checkbox" className="size-5 shrink-0" checked={picked.includes(t.node_id)} onChange={() => setPicked((p) => toggle(p, t.node_id))} />
                    <span>{t.title} <span className="text-muted">({t.available})</span></span>
                  </label>
                ))}
              </fieldset>
            </details>
          );
        })}
      </div>

      <fieldset>
        <legend className="label">{tx("Question sources")}</legend>
        {options.sources.map((s) => (
          <label key={s} className="flex min-h-11 items-center gap-3">
            <input type="checkbox" className="size-5" checked={sources.includes(s)} onChange={() => setSources((x) => toggle(x, s))} />
            {tx(SOURCES[s] ?? s)}
          </label>
        ))}
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="count">{tx("Number of questions")}</label>
          <input className="field" id="count" type="number" min={1} max={50} required value={count || ""} onChange={(e) => setCount(Number(e.target.value))} />
        </div>
        <div>
          <label className="flex min-h-8 items-center gap-3 font-medium">
            <input type="checkbox" className="size-5" checked={timed} onChange={(e) => setTimed(e.target.checked)} />
            {tx("Set a time limit, in minutes")}
          </label>
          <input className="field" aria-label={tx("Set a time limit, in minutes")} type="number" min={1} max={180} required={timed} disabled={!timed} value={minutes || ""} onChange={(e) => setMinutes(Number(e.target.value))} />
        </div>
      </div>

      <div role="status" className="space-y-2">
        {!ready && <p className="text-muted">{tx("Choose at least one topic.")}</p>}
        {available !== null && <p>{tx("New questions available for this choice: {n}", { n: available })}</p>}
        {short && (
          <label className="flex min-h-11 items-center gap-3 rounded-xl bg-due-tint p-3 text-due">
            <input type="checkbox" className="size-5 shrink-0" checked={accepted === agreement} onChange={(e) => setAccepted(e.target.checked ? agreement : null)} />
            {tx("You asked for {a}, but only {b} exist. Make a test with {b}.", { a: count, b: available })}
          </label>
        )}
      </div>
      {(check.error || start.error) && <ErrorNote message={(start.error || check.error)!} />}
      <button className="btn btn-primary" disabled={start.busy || !available || (short && accepted !== agreement)}>
        {start.busy ? tx("Opening…") : tx("Start this test")}
      </button>
    </form>
  );
}
