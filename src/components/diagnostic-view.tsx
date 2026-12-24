"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { api, ApiError, paths, type TestResponse, type TestResult } from "@/lib/api-client";
import { ErrorNote, FallbackNote, Loading } from "./ui";
import { useAction, useApi } from "./use-api";

export function DiagnosticView({ testId, from }: { testId: string; from: string }) {
  const { data, error, loading, reload } = useApi<TestResponse>(paths.test(testId));
  if (!data) {
    if (error?.status === 404) return <p>This quiz was not found. <Link className="link" href="/today">Go to Today</Link></p>;
    return error
      ? <ErrorNote message={`The quiz did not load. ${error.message}`} onRetry={reload} busy={loading} />
      : <Loading label="Loading quiz" />;
  }
  return data.status === "submitted" ? <Result testId={testId} /> : <Quiz test={data} from={from} onSubmitted={reload} />;
}

function Quiz({ test, from, onSubmitted }: { test: TestResponse; from: string; onSubmitted: () => void }) {
  const [chosen, setChosen] = useState<Record<string, number | null>>(() => Object.fromEntries(test.questions.map((q) => [q.id, q.chosen])));
  const [unsaved, setUnsaved] = useState<Record<string, number | null>>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const submit = useAction();
  // Saves run one at a time so a slow earlier choice cannot overwrite a later one.
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  function save(questionId: string, value: number | null) {
    const run = queue.current.then(async () => {
      try {
        await api.answer(test.id, questionId, value);
        setSaveError(null);
        setUnsaved((u) => {
          if (u[questionId] !== value) return u;
          const next = { ...u };
          delete next[questionId];
          return next;
        });
      } catch (e) {
        setSaveError(e instanceof ApiError ? e.message : "Something went wrong.");
        throw e;
      }
    });
    queue.current = run.catch(() => undefined);
    return run;
  }

  function choose(questionId: string, value: number | null) {
    setChosen((c) => ({ ...c, [questionId]: value }));
    setUnsaved((u) => ({ ...u, [questionId]: value }));
    save(questionId, value).catch(() => undefined);
  }

  const saveAll = () => Promise.all(Object.entries(unsaved).map(([q, v]) => save(q, v)));
  const answered = Object.values(chosen).filter((v) => v !== null).length;
  const blank = test.questions.length - answered;
  const pending = Object.keys(unsaved).length;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1>Starting quiz</h1>
        <p className="mt-2 text-muted">{test.exam.name}. No time limit. Answers are shown after you submit.</p>
      </div>
      <ol className="space-y-5">
        {test.questions.map((q, i) => (
          <li key={q.id} className="card">
            <fieldset>
              <legend className="mb-3 text-lg font-medium">{i + 1}. {q.stem}</legend>
              <div className="space-y-2">
                {q.options.map((option, index) => (
                  <label key={index} className="choice">
                    <input type="radio" name={q.id} checked={chosen[q.id] === index} disabled={submit.busy} onChange={() => choose(q.id, index)} />
                    {option}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-muted">
              <span>{q.source_label}</span>
              {q.fallback && <FallbackNote />}
              {chosen[q.id] !== null && (
                <button type="button" className="link ml-auto min-h-11" disabled={submit.busy} onClick={() => choose(q.id, null)}>
                  Clear answer<span className="sr-only"> to question {i + 1}</span>
                </button>
              )}
            </div>
          </li>
        ))}
      </ol>

      {saveError && pending > 0 && (
        <ErrorNote message={`${pending} ${pending === 1 ? "answer is" : "answers are"} not saved yet. ${saveError}`} onRetry={() => void saveAll().catch(() => undefined)} />
      )}
      {submit.error && !saveError && <ErrorNote message={`Not submitted. ${submit.error}`} />}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button" className="btn btn-primary" disabled={submit.busy || answered === 0}
          onClick={async () => {
            if (await submit.run(async () => { await saveAll(); await api.submitTest(test.id); })) onSubmitted();
          }}
        >
          {submit.busy ? "Submitting…" : blank && answered ? `Submit with ${blank} blank` : "Submit"}
        </button>
        <Link className="btn" href={from}>Finish later</Link>
        <p role="status" className="text-muted">
          {answered} of {test.questions.length} answered{answered > 0 && (!pending ? ", all saved" : saveError ? `, ${pending} not saved` : ", saving…")}
        </p>
      </div>
    </div>
  );
}

function Result({ testId }: { testId: string }) {
  const { data: r, error, loading, reload } = useApi<TestResult>(paths.result(testId));
  if (!r) {
    return error
      ? <ErrorNote message={`Your quiz is submitted, but the result did not load. ${error.message}`} onRetry={reload} busy={loading} />
      : <Loading label="Loading result" />;
  }
  const { score } = r;
  const here = encodeURIComponent(`/diagnostic/${testId}`);

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <h1>Your result: {score.correct}/{score.total}</h1>
        <p className="mt-2 max-w-prose">
          {score.correct} correct, {score.wrong} wrong{score.blank > 0 && `, ${score.blank} left blank`}.{" "}
          <span className="text-muted">
            This covers only {score.total} {score.total === 1 ? "question" : "questions"}. It is a starting point, not a prediction of your exam result.
          </span>
        </p>
      </div>

      {r.suggested && (
        <section className="on-brand rounded-2xl bg-brand p-6 text-white">
          <p className="text-white/85">Your first task · {r.suggested.minutes} min</p>
          <h2 className="mt-1 text-xl">{r.suggested.title}</h2>
          <p className="mt-1 text-white/90">{r.suggested.reason}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link className="btn btn-invert" href={r.suggested.destination}>Start</Link>
            <Link className="btn btn-ghost-invert" href="/today">Go to Today</Link>
          </div>
        </section>
      )}
      {!r.suggested && <Link className="btn btn-primary" href="/today">Go to Today</Link>}

      <section>
        <h2 className="mb-3">Topics in this quiz</h2>
        <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
          {r.topics.map((t) => (
            <li key={t.node_id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 p-4">
              <Link className="link" href={`/topics/${encodeURIComponent(t.node_id)}?from=${here}`}>{t.title}</Link>
              <span className={`tag ${t.wrong ? "tag-due" : ""}`}>
                {t.blank === t.asked ? `Left blank (${t.asked} asked)` : `${t.correct} of ${t.asked} correct`}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {r.unknown.length > 0 && (
        <details className="card">
          <summary className="font-medium">Unknown: {r.unknown.length} topics not tested</summary>
          <p className="mt-2 text-muted">The quiz did not ask about these, so it says nothing about how well you know them.</p>
          <ul className="mt-3 list-disc space-y-1 pl-5">{r.unknown.map((u) => <li key={u.node_id}>{u.title}</li>)}</ul>
        </details>
      )}

      <section>
        <h2 className="mb-3">Answers</h2>
        <ol className="space-y-4">
          {r.review.map((q, i) => (
            <li key={q.question_id} className="card space-y-2">
              <p className="font-medium">{i + 1}. {q.stem}</p>
              <p>
                <span className="text-muted">Your answer:</span> {q.chosen === null ? "Left blank" : q.options[q.chosen]}{" "}
                {q.chosen !== null && <span className={`tag ${q.chosen === q.correct_index ? "" : "tag-due"}`}>{q.chosen === q.correct_index ? "Correct" : "Wrong"}</span>}
              </p>
              {q.chosen !== q.correct_index && <p><span className="text-muted">Correct answer:</span> {q.options[q.correct_index]}</p>}
              <p>{q.explanation}</p>
              <p className="text-sm text-muted">{q.source_ref}. {q.source_label}.</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
