"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { api, ApiError, paths, type TestResponse, type TestResult } from "@/lib/api-client";
import { useText } from "./language";
import { ErrorNote, FallbackNote, Loading } from "./ui";
import { useAction, useApi } from "./use-api";

/** Used by the starting quiz, own tests and mock tests. */
export function TestView({ testId, from }: { testId: string; from: string }) {
  const tx = useText();
  const { data, error, loading, reload, fetchedAt } = useApi<TestResponse>(paths.test(testId));
  if (!data) {
    if (error?.status === 404) return <p>{tx("This test was not found.")} <Link className="link" href="/today">{tx("Go to Today")}</Link></p>;
    return error
      ? <ErrorNote message={`${tx("The test did not load.")} ${error.message}`} onRetry={reload} busy={loading} />
      : <Loading label={tx("Loading")} />;
  }
  return data.status === "submitted"
    ? <Result testId={testId} />
    : <Questions test={data} from={from} endsAt={data.seconds_left === null ? null : fetchedAt + data.seconds_left * 1000} onClosed={reload} />;
}

function Timer({ endsAt, onEnd }: { endsAt: number; onEnd: () => void }) {
  const tx = useText();
  const [left, setLeft] = useState(() => Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)));
  useEffect(() => {
    const tick = setInterval(() => {
      const now = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setLeft(now);
      if (now === 0) onEnd(); // Repeats each second until the server confirms the test is closed.
    }, 1000);
    return () => clearInterval(tick);
  }, [endsAt, onEnd]);
  const time = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  return (
    <p className={`tag text-base tabular-nums ${left <= 60 ? "tag-due" : ""}`}>
      <span role="timer" aria-label={tx("Time left")}>{time}</span>
      <span role="status" className="sr-only">{left <= 60 && tx("Less than a minute left.")}</span>
    </p>
  );
}

type Entry = { chosen: number | null; marked: boolean };

function Questions({ test, from, endsAt, onClosed }: { test: TestResponse; from: string; endsAt: number | null; onClosed: () => void }) {
  const tx = useText();
  const [entries, setEntries] = useState<Record<string, Entry>>(() => Object.fromEntries(test.questions.map((q) => [q.id, { chosen: q.chosen, marked: q.marked }])));
  const [unsaved, setUnsaved] = useState<Record<string, Entry>>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const submit = useAction();
  const isQuiz = test.kind === "diagnostic";
  // Saves run one at a time so a slow earlier choice cannot overwrite a later one.
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  function save(questionId: string, value: Entry) {
    const run = queue.current.then(async () => {
      try {
        await api.answer(test.id, questionId, value.chosen, value.marked);
        setSaveError(null);
        setUnsaved((u) => {
          if (u[questionId] !== value) return u;
          const next = { ...u };
          delete next[questionId];
          return next;
        });
      } catch (e) {
        if (e instanceof ApiError && e.status === 409) onClosed();
        setSaveError(e instanceof ApiError ? e.message : "Something went wrong. Try again.");
        throw e;
      }
    });
    queue.current = run.catch(() => undefined);
    return run;
  }

  function change(questionId: string, patch: Partial<Entry>) {
    const value = { ...entries[questionId], ...patch };
    setEntries((c) => ({ ...c, [questionId]: value }));
    setUnsaved((u) => ({ ...u, [questionId]: value }));
    save(questionId, value).catch(() => undefined);
  }

  const saveAll = () => Promise.all(Object.entries(unsaved).map(([q, v]) => save(q, v)));
  const answered = Object.values(entries).filter((v) => v.chosen !== null).length;
  const marked = Object.values(entries).filter((v) => v.marked).length;
  const blank = test.questions.length - answered;
  const pending = Object.keys(unsaved).length;
  const send = async () => {
    if (await submit.run(async () => { await saveAll(); await api.submitTest(test.id); })) onClosed();
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1>{test.title}</h1>
        <p className="mt-2 text-muted">
          {tx(test.exam.name)}. {endsAt ? tx("When the time ends, your saved answers are submitted.") : tx("No time limit.")} {tx("Answers are shown after you submit.")}
        </p>
        {test.marking && (
          <p className="mt-1 text-muted">
            {tx("Practice marking: +{r} for a right answer, −{w} for a wrong one, 0 for a blank. This is not the official marking.", { r: test.marking.right, w: test.marking.wrong })}
          </p>
        )}
      </div>

      {!isQuiz && (
        <nav aria-label={tx("Questions")} className="sticky top-0 z-10 -mx-4 flex flex-wrap items-center gap-2 border-b border-line bg-page px-4 py-3">
          {endsAt && <Timer endsAt={endsAt} onEnd={onClosed} />}
          {test.questions.map((q, i) => {
            const e = entries[q.id];
            const state = [tx(e.chosen === null ? "not answered" : "answered"), ...(e.marked ? [tx("marked for review")] : [])].join(", ");
            return (
              <a
                key={q.id} href={`#q-${i + 1}`} aria-label={`${tx("Question {n}", { n: i + 1 })}: ${state}`}
                className={`flex size-11 items-center justify-center rounded-lg border-2 font-medium ${e.marked ? "border-due" : "border-control"} ${e.chosen === null ? "bg-surface" : "bg-brand text-white"}`}
              >
                {i + 1}{e.marked && "*"}
              </a>
            );
          })}
        </nav>
      )}

      <ol className="space-y-5">
        {test.questions.map((q, i) => {
          const e = entries[q.id];
          return (
            <li key={q.id} id={`q-${i + 1}`} className="card scroll-mt-36">
              <fieldset>
                <legend className="mb-3 text-lg font-medium">{i + 1}. {q.stem}</legend>
                <div className="space-y-2">
                  {q.options.map((option, index) => (
                    <label key={index} className="choice">
                      <input type="radio" name={q.id} checked={e.chosen === index} disabled={submit.busy} onChange={() => change(q.id, { chosen: index })} />
                      {option}
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
                <span>{tx(q.source_label)}</span>
                {q.fallback && <FallbackNote />}
                {!isQuiz && (
                  <label className="flex min-h-11 items-center gap-2">
                    <input type="checkbox" className="size-5" checked={e.marked} disabled={submit.busy} onChange={() => change(q.id, { marked: !e.marked })} />
                    {tx("Mark for review")}
                  </label>
                )}
                {e.chosen !== null && (
                  <button type="button" className="link ml-auto min-h-11" disabled={submit.busy} onClick={() => change(q.id, { chosen: null })}>
                    {tx("Clear answer")}<span className="sr-only"> {i + 1}</span>
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {saveError && pending > 0 && (
        <ErrorNote message={`${tx("Answers not saved yet: {n}.", { n: pending })} ${tx(saveError)}`} onRetry={() => void saveAll().catch(() => undefined)} />
      )}
      {submit.error && !saveError && <ErrorNote message={`${tx("Not submitted.")} ${submit.error}`} />}

      {confirming ? (
        <section className="card space-y-4" aria-label={tx("Submit")}>
          <h2>{tx("Submit now?")}</h2>
          <p>{tx("Answered: {a}. Blank: {b}. Marked for review: {m}.", { a: answered, b: blank, m: marked })}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" disabled={submit.busy} onClick={send}>{submit.busy ? tx("Submitting…") : tx("Submit")}</button>
            <button type="button" className="btn" disabled={submit.busy} onClick={() => setConfirming(false)}>{tx("Keep working")}</button>
          </div>
        </section>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className="btn btn-primary" disabled={submit.busy || (isQuiz && answered === 0)} onClick={() => (isQuiz ? void send() : setConfirming(true))}>
            {submit.busy ? tx("Submitting…") : isQuiz && blank && answered ? tx("Submit with {n} blank", { n: blank }) : tx("Submit")}
          </button>
          <Link className="btn" href={from}>{tx("Finish later")}</Link>
          <p role="status" className="text-muted">
            {tx("{a} of {b} answered", { a: answered, b: test.questions.length })}
            {pending > 0 && `, ${saveError ? tx("not saved") : tx("saving…")}`}
          </p>
        </div>
      )}
    </div>
  );
}

function Result({ testId }: { testId: string }) {
  const tx = useText();
  const { data: r, error, loading, reload } = useApi<TestResult>(paths.result(testId));
  if (!r) {
    return error
      ? <ErrorNote message={`${tx("Your test is submitted, but the result did not load.")} ${error.message}`} onRetry={reload} busy={loading} />
      : <Loading label={tx("Loading")} />;
  }
  const { score, marks } = r;
  const here = encodeURIComponent(`/${r.kind === "diagnostic" ? "diagnostic" : "tests"}/${testId}`);

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <p className="text-muted">{r.title}</p>
        <h1>{tx("Your result: {a}/{b}", { a: score.correct, b: score.total })}</h1>
        {r.timed_out && <p className="mt-2 text-due">{tx("The time ended, so your saved answers were submitted.")}</p>}
        <p className="mt-2 max-w-prose">
          {tx("Correct: {c}. Wrong: {w}. Blank: {b}.", { c: score.correct, w: score.wrong, b: score.blank })}{" "}
          <span className="text-muted">{tx("This covers only these questions. It is not a prediction of your exam result.")}</span>
        </p>
        {marks && (
          <p className="mt-2">
            {tx("Practice marks: {s} of {m} (+{r} right, −{w} wrong). This is not the official marking.", { s: marks.score, m: marks.max, r: marks.right, w: marks.wrong })}
          </p>
        )}
        {score.wrong > 0 && <p className="mt-2 text-muted">{tx("Topics you got wrong will come back for revision tomorrow.")}</p>}
      </div>

      {r.suggested && (
        <section className="on-brand rounded-2xl bg-brand p-6 text-white">
          <p className="text-white/85">{tx("Your first task")} · {tx("{m} min", { m: r.suggested.minutes })}</p>
          <h2 className="mt-1 text-xl">{r.suggested.title}</h2>
          <p className="mt-1 text-white/90">{r.suggested.reason}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link className="btn btn-invert" href={r.suggested.destination}>{tx("Start")}</Link>
            <Link className="btn btn-ghost-invert" href="/today">{tx("Go to Today")}</Link>
          </div>
        </section>
      )}
      {!r.suggested && <Link className="btn btn-primary" href="/today">{tx("Go to Today")}</Link>}

      <section>
        <h2 className="mb-3">{tx("Topics in this test")}</h2>
        <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
          {r.topics.map((t) => (
            <li key={t.node_id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 p-4">
              <Link className="link" href={`/topics/${encodeURIComponent(t.node_id)}?from=${here}`}>{t.title}</Link>
              <span className={`tag ${t.wrong ? "tag-due" : ""}`}>
                {t.blank === t.asked ? tx("Left blank") : tx("{a} of {b} correct", { a: t.correct, b: t.asked })}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {r.unknown.length > 0 && (
        <details className="card">
          <summary className="font-medium">{tx("Unknown, because not tested here: {n} topics", { n: r.unknown.length })}</summary>
          <p className="mt-2 text-muted">{tx("The test did not ask about these, so it says nothing about how well you know them.")}</p>
          <ul className="mt-3 list-disc space-y-1 pl-5">{r.unknown.map((u) => <li key={u.node_id}>{u.title}</li>)}</ul>
        </details>
      )}

      <section>
        <h2 className="mb-3">{tx("Answers")}</h2>
        <ol className="space-y-4">
          {r.review.map((q, i) => (
            <li key={q.question_id} className="card space-y-2">
              <p className="font-medium">{i + 1}. {q.stem}</p>
              <p>
                <span className="text-muted">{tx("Your answer:")}</span> {q.chosen === null ? tx("Left blank") : q.options[q.chosen]}{" "}
                {q.chosen !== null && <span className={`tag ${q.chosen === q.correct_index ? "" : "tag-due"}`}>{q.chosen === q.correct_index ? tx("Correct") : tx("Wrong")}</span>}
              </p>
              {q.chosen !== q.correct_index && <p><span className="text-muted">{tx("Correct answer:")}</span> {q.options[q.correct_index]}</p>}
              <p>{q.explanation}</p>
              <p className="text-sm text-muted">{q.source_ref}. {tx(q.source_label)}.</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
