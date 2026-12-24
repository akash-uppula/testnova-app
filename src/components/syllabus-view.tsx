"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { api, paths, type SyllabusResponse } from "@/lib/api-client";
import { filterTree } from "@/lib/syllabus-tree";
import type { SyllabusNodeDto } from "@/lib/types";
import { ErrorNote, FallbackNote, Loading } from "./ui";
import { useAction, useApi } from "./use-api";

const CHANGE_LABEL = { moved: "Moved", remapped: "Updated topic", unresolved: "Change under review" };

export function SyllabusView() {
  const router = useRouter();
  const params = useSearchParams();
  const pick = (k: string) => params.get(k) ?? undefined;
  const { data, error, loading, reload } = useApi<SyllabusResponse>(
    paths.syllabus({ exam_id: pick("exam_id"), paper_id: pick("paper_id"), version_id: pick("version_id") }),
  );
  const [query, setQuery] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const action = useAction();

  if (!data) {
    return (
      <div className="space-y-6">
        <h1>Syllabus</h1>
        {error ? <ErrorNote message={`The syllabus did not load. ${error.message}`} onRetry={reload} busy={loading} /> : <Loading label="Loading syllabus" />}
      </div>
    );
  }

  const go = (q: Record<string, string>) => router.replace(`/syllabus?${new URLSearchParams(q)}`, { scroll: false });
  const { selected, counts, version } = data;
  const exam = data.exams.find((e) => e.id === selected.exam_id)!;
  const paper = exam.papers.find((p) => p.id === selected.paper_id)!;
  const visible = filterTree(data.nodes, query);
  const matches = visible.filter((n) => n.is_leaf).length;
  const from = encodeURIComponent(`/syllabus${params.size ? `?${params}` : ""}`);

  async function toggle(node: SyllabusNodeDto) {
    setSavingId(node.id);
    if (await action.run(() => api.setDone(node.id, !node.done))) reload();
    setSavingId(null);
  }

  const branch = (parentId: string | null): React.ReactNode => {
    const children = visible.filter((n) => n.parent_id === parentId);
    if (!children.length) return null;
    return (
      <ul className={parentId ? "ml-2 border-l border-line pl-3 sm:ml-3 sm:pl-5" : "space-y-2"}>
        {children.map((n) => (
          <li key={n.id}>
            {n.is_leaf ? (
              <Leaf node={n} from={from} saving={savingId === n.id} disabled={action.busy} onToggle={() => toggle(n)} />
            ) : (
              <details open key={query ? "search" : "all"}>
                <summary className="min-h-11 py-2">
                  <span className={n.parent_id ? "font-medium" : "text-lg font-semibold"}>{n.title}</span>{" "}
                  <span className="tag">{n.kind === "official_heading" ? "Official heading" : "Editorial grouping"}</span>{" "}
                  {n.fallback && <FallbackNote />}
                  {n.official_ref && <span className="mt-1 block max-w-prose text-sm text-muted">{n.official_ref}</span>}
                </summary>
                {branch(n.id)}
              </details>
            )}
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1>Syllabus</h1>
        <p className="mt-2 max-w-prose">
          <strong>{counts.reviewed_done} of {counts.reviewed_leaves}</strong> reviewed topics studied.
          {counts.unreviewed_leaves > 0 && ` ${counts.unreviewed_leaves} unreviewed ${counts.unreviewed_leaves === 1 ? "topic is" : "topics are"} not counted.`}
          {" "}<span className="text-muted">Studied means you have covered it. It is not a test score.</span>
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label" htmlFor="exam">Exam</label>
          <select className="field" id="exam" value={exam.id} onChange={(e) => go({ exam_id: e.target.value })}>
            {data.exams.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="paper">Paper</label>
          <select className="field" id="paper" value={paper.id} onChange={(e) => go({ exam_id: exam.id, paper_id: e.target.value })}>
            {exam.papers.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="version">Syllabus version</label>
          <select className="field" id="version" value={selected.version_id} onChange={(e) => go({ exam_id: exam.id, paper_id: paper.id, version_id: e.target.value })}>
            {paper.versions.map((v) => <option key={v.id} value={v.id}>{v.label}{v.is_current ? " (current)" : ""}</option>)}
          </select>
        </div>
      </div>

      {!version.is_current && <p className="rounded-xl bg-due-tint p-4 text-due">You are viewing an older version of this syllabus.</p>}
      {counts.unresolved > 0 && (
        <p className="rounded-xl bg-due-tint p-4 text-due">
          {counts.unresolved} {counts.unresolved === 1 ? "topic" : "topics"} changed in this version and earlier progress could not be carried over. Look for “Change under review”.
        </p>
      )}

      <div>
        <label className="label" htmlFor="search">Search topics</label>
        <input className="field" id="search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-describedby="search-help" />
        <p id="search-help" role="status" className="mt-1.5 text-sm text-muted">
          {query ? `${matches} ${matches === 1 ? "topic" : "topics"} found` : "Try “Article 19”, “freedom of speech” or “writs”."}
        </p>
      </div>

      {error && <ErrorNote message={`Could not refresh the syllabus. ${error.message}`} onRetry={reload} busy={loading} />}
      {action.error && <ErrorNote message={`Not saved. ${action.error}`} />}

      <section aria-label="Topics" className="card">
        {visible.length ? branch(null) : (
          <div className="space-y-3">
            <p>No topic matches “{query}”.</p>
            <button type="button" className="btn" onClick={() => setQuery("")}>Clear search</button>
          </div>
        )}
      </section>

      <p className="text-sm text-muted">
        Source: <a className="link" href={version.source_url} target="_blank" rel="noreferrer">{version.source_title}</a>. {version.label}.
        {version.is_demo && " This is demo data covering one Polity branch. Check the official notice before relying on it."}
      </p>
    </div>
  );
}

function Leaf({ node: n, from, saving, disabled, onToggle }: {
  node: SyllabusNodeDto; from: string; saving: boolean; disabled: boolean; onToggle: () => void;
}) {
  return (
    <div className="flex items-start gap-2 py-1">
      <label className="-m-1 flex size-11 shrink-0 cursor-pointer items-center justify-center">
        <input type="checkbox" className="size-5" checked={saving ? !n.done : n.done} disabled={disabled} onChange={onToggle} aria-label={`Studied: ${n.title}`} />
      </label>
      <div className="min-w-0 py-1">
        <Link className="link" href={`/topics/${encodeURIComponent(n.id)}?from=${from}`}>{n.title}</Link>{" "}
        {n.review_status === "unreviewed" && <span className="tag tag-due">Not reviewed</span>}{" "}
        {n.change && <span className={`tag ${n.change === "unresolved" ? "tag-due" : ""}`}>{CHANGE_LABEL[n.change]}</span>}{" "}
        {n.fallback && <FallbackNote />}
        {n.change_note && <p className="text-sm text-muted">{n.change_note}</p>}
      </div>
    </div>
  );
}
