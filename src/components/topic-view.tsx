"use client";

import Link from "next/link";
import { api, paths, type TopicResponse } from "@/lib/api-client";
import { ErrorNote, FallbackNote, Loading } from "./ui";
import { useAction, useApi } from "./use-api";
import { useText } from "./language";

export function TopicView({ nodeId, from }: { nodeId: string; from: string }) {
  const tx = useText();
  const { data: t, error, loading, reload } = useApi<TopicResponse>(paths.topic(nodeId));
  const action = useAction();
  const backLabel = from.startsWith("/today") ? "Back to Today" : /^\/(diagnostic|tests\/)/.test(from) ? "Back to your result" : from.startsWith("/revision") ? "Back to revision" : from.startsWith("/compare") ? "Back to comparison" : "Back to syllabus";
  const back = <Link className="link inline-flex min-h-11 items-center" href={from}>{tx(backLabel)}</Link>;

  if (!t) {
    return (
      <div className="space-y-4">
        {back}
        {error?.status === 404
          ? <p>{tx("This topic does not exist or is no longer available.")}</p>
          : error ? <ErrorNote message={`${tx("This topic did not load.")} ${error.message}`} onRetry={reload} busy={loading} /> : <Loading label={tx("Loading topic")} />}
      </div>
    );
  }

  const change = async (work: () => Promise<unknown>) => {
    if (await action.run(work)) reload();
  };
  // A study task on a topic that is already ticked still needs its own finish button.
  const finishable = t.pending_tasks.filter((p) => p.activity === "revision" || t.done);

  return (
    <article className="max-w-2xl space-y-6">
      <div>
        {back}
        {t.breadcrumbs.length > 0 && (
          <nav aria-label={tx("Breadcrumb")}>
            <ol className="flex flex-wrap gap-x-2 text-sm text-muted">
              {t.breadcrumbs.map((b, i) => <li key={b.id}>{i > 0 && <span aria-hidden>/ </span>}{b.title}</li>)}
            </ol>
          </nav>
        )}
        <h1 className="mt-2">{t.title}</h1>
        <p className="mt-2 flex flex-wrap gap-2">
          <span className="tag">{t.kind === "official_heading" ? tx("Official heading") : tx("Editorial topic")}</span>
          {t.review_status === "unreviewed" && <span className="tag tag-due">{tx("Not reviewed")}</span>}
          {t.fallback && <FallbackNote />}
        </p>
      </div>

      <div className="max-w-prose space-y-2 text-lg leading-relaxed">
        <p>{t.summary ?? tx("No overview is available for this topic yet.")}</p>
        {t.summary_fallback && <p><FallbackNote /></p>}
      </div>

      {t.is_leaf && (
        <section className="card space-y-4" aria-label={tx("Your progress")}>
          <dl className="grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-muted">{tx("Studied")}</dt>
              <dd className="text-lg font-medium" aria-live="polite">{t.done ? tx("Yes") : tx("Not yet")}</dd>
            </div>
            <div>
              <dt className="text-muted">{tx("Tested")}</dt>
              <dd className="text-lg font-medium">{t.tested.asked ? tx("{a} of {b} correct", { a: t.tested.correct, b: t.tested.asked }) : tx("Not tested yet")}</dd>
            </div>
          </dl>
          <div className="flex flex-wrap gap-2">
            {finishable.map((p) => (
              <button key={p.id} type="button" className="btn btn-primary" disabled={action.busy} onClick={() => change(() => api.completeTask(p.id))}>
                {p.activity === "revision" ? tx("Finish revision") : tx("Finish this session")}
              </button>
            ))}
            {t.done ? (
              <button type="button" className="btn" disabled={action.busy} onClick={() => change(() => api.setDone(t.id, false))}>{tx("Mark as not studied")}</button>
            ) : (
              <button type="button" className={`btn ${finishable.length ? "" : "btn-primary"}`} disabled={action.busy} onClick={() => change(() => api.setDone(t.id, true))}>
                {action.busy ? tx("Saving…") : tx("Mark as studied")}
              </button>
            )}
          </div>
          {action.error && <ErrorNote message={`${tx("Not saved.")} ${action.error}`} />}
          {error && <ErrorNote message={`${tx("Saved, but this page could not refresh.")} ${error.message}`} onRetry={reload} busy={loading} />}
        </section>
      )}

      <section>
        <h2>{tx("Source")}</h2>
        <p className="mt-1 max-w-prose text-muted">
          {t.official_ref && <>{t.official_ref}. </>}
          <a className="link" href={t.source.url} target="_blank" rel="noreferrer">{t.source.title}</a>. {tx(t.source.version_label)}.
        </p>
      </section>
    </article>
  );
}
