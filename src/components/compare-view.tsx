"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  api,
  paths,
  type OverlapEvidenceResponse,
  type OverlapGapsResponse,
  type OverlapPlanPreviewResponse,
  type OverlapResponse,
} from "@/lib/api-client";
import { useText } from "./language";
import { ErrorNote, Loading } from "./ui";
import { useAction, useApi } from "./use-api";

const GROUPS = {
  shared: "Shared",
  adaptation: "Needs adaptation",
  target_only: "Only in this exam",
  unreviewed: "Not reviewed",
} as const;

const EVIDENCE = { studied: "Studied", tested: "Tested", unknown: "Unknown" } as const;

const ACTION_LABELS = {
  learn: "Start learning",
  adapt: "Adapt topic",
  target_only: "Open topic",
  review_pending: "Review pending",
} as const;

export function CompareView() {
  const tx = useText();
  const router = useRouter();
  const params = useSearchParams();

  const targetExamParam = params.get("target_exam_id") ?? undefined;
  const targetPaperParam = params.get("target_paper") ?? undefined;
  const scopeNodeParam = params.get("node_id") ?? undefined;

  const query = {
    target_exam_id: targetExamParam,
    target_paper: targetPaperParam,
    node_id: scopeNodeParam,
  };

  const { data, error, loading, reload } = useApi<OverlapResponse>(paths.overlap(query));
  const [tab, setTab] = useState<"tree" | "gaps">("tree");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | keyof typeof GROUPS>("all");
  const [evidenceNodeId, setEvidenceNodeId] = useState<string | null>(null);

  const updateUrl = (next: Record<string, string | undefined>) => {
    const merged = {
      target_exam_id: next.target_exam_id ?? targetExamParam,
      target_paper: "target_paper" in next ? next.target_paper : targetPaperParam,
      node_id: "node_id" in next ? next.node_id : scopeNodeParam,
    };
    const sp = new URLSearchParams(Object.entries(merged).filter(([, v]) => v) as [string, string][]);
    router.replace(`/compare${sp.size ? `?${sp}` : ""}`, { scroll: false });
  };

  if (!data) {
    return error ? (
      <ErrorNote message={`${tx("The comparison did not load.")} ${error.message}`} onRetry={reload} busy={loading} />
    ) : (
      <Loading label={tx("Loading")} />
    );
  }

  const targetExam = data.exams.find((e) => e.id === data.target?.id);
  const { summary, student_transfer: transfer, selected } = data;
  const qLower = search.trim().toLowerCase();

  const visibleBranches = data.branches
    .filter((b) => !selected.scope_node_id || b.id === selected.scope_node_id)
    .map((b) => ({
      ...b,
      topics: b.topics.filter((t) => {
        if (statusFilter !== "all" && t.group !== statusFilter) return false;
        if (qLower && !t.search_terms.some((s) => s.toLowerCase().includes(qLower))) return false;
        return true;
      }),
    }))
    .filter((b) => b.topics.length > 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1>{tx("Compare exams")}</h1>
            <span className="tag tag-due">{tx("Sample data")}</span>
          </div>
          <p className="mt-2 max-w-prose text-muted">
            {tx(
              "See which topics of a second exam you already meet in {exam}. This compares syllabuses. It does not measure how prepared you are.",
              { exam: tx(data.source.name) },
            )}
          </p>
        </div>
      </div>

      {/* Selectors */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label" htmlFor="target">
            {tx("Second exam")}
          </label>
          <select
            className="field"
            id="target"
            value={data.target?.id ?? ""}
            onChange={(e) => {
              setEvidenceNodeId(null);
              updateUrl({ target_exam_id: e.target.value || undefined, target_paper: undefined, node_id: undefined });
            }}
          >
            {!data.target && <option value="">{tx("Choose an exam")}</option>}
            {data.exams.map((e) => (
              <option key={e.id} value={e.id}>
                {tx(e.name)}
              </option>
            ))}
          </select>
        </div>

        {targetExam && targetExam.papers.length > 0 && (
          <div>
            <label className="label" htmlFor="target-paper">
              {tx("Paper")}
            </label>
            <select
              className="field"
              id="target-paper"
              value={selected.target_paper_id ?? ""}
              onChange={(e) => {
                setEvidenceNodeId(null);
                updateUrl({ target_paper: e.target.value || undefined, node_id: undefined });
              }}
            >
              {targetExam.papers.map((p) => (
                <option key={p.id} value={p.id}>
                  {tx(p.name)}
                </option>
              ))}
            </select>
          </div>
        )}

        {data.branches.length > 0 && (
          <div>
            <label className="label" htmlFor="scope-branch">
              {tx("Branch")}
            </label>
            <select
              className="field"
              id="scope-branch"
              value={selected.scope_node_id ?? ""}
              onChange={(e) => {
                setEvidenceNodeId(null);
                updateUrl({ node_id: e.target.value || undefined });
              }}
            >
              <option value="">{tx("All branches")}</option>
              {data.branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {data.target && (
        <>
          {/* Screen 1: Summary & Personal Transfer Dashboard */}
          <div className="grid gap-4 md:grid-cols-2">
            <section className="card space-y-3" aria-label={tx("Syllabus overlap")}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2>{tx("Syllabus overlap")}</h2>
                <span className="text-sm text-muted">
                  {tx("{a} of {b} reviewed", { a: summary.reviewed_leaves, b: summary.target_leaves })}
                </span>
              </div>

              {summary.overlap_percent !== null ? (
                <div>
                  <p className="text-3xl font-semibold text-brand">{summary.overlap_percent}%</p>
                  <p className="mt-1 text-muted">
                    {tx("{a} of {b} shared topics", { a: summary.shared, b: summary.target_leaves })}
                  </p>
                </div>
              ) : (
                <div className="rounded-xl bg-due-tint p-3 text-due">
                  <p className="font-semibold">{tx("Unknown")}</p>
                  <p className="mt-1 text-sm">
                    {summary.unreviewed > 0
                      ? tx("No percentage until every topic is reviewed")
                      : tx("No mapped topics in this scope.")}
                  </p>
                </div>
              )}

              <dl className="grid grid-cols-2 gap-2 pt-1 text-sm sm:grid-cols-4">
                <div className="rounded-lg bg-tint p-2">
                  <dt className="text-muted">{tx("Shared")}</dt>
                  <dd className="text-lg font-semibold">{summary.shared}</dd>
                </div>
                <div className="rounded-lg bg-tint p-2">
                  <dt className="text-muted">{tx("Needs adaptation")}</dt>
                  <dd className="text-lg font-semibold">{summary.needs_adaptation}</dd>
                </div>
                <div className="rounded-lg bg-tint p-2">
                  <dt className="text-muted">{tx("Only in this exam")}</dt>
                  <dd className="text-lg font-semibold">{summary.target_only}</dd>
                </div>
                <div className="rounded-lg bg-tint p-2">
                  <dt className="text-muted">{tx("Not reviewed")}</dt>
                  <dd className="text-lg font-semibold">{summary.unreviewed}</dd>
                </div>
              </dl>

              <p className="text-xs text-muted">
                {selected.source_version_label && selected.target_version_label
                  ? `${tx(selected.source_version_label)} → ${tx(selected.target_version_label)} · ${data.mapping_version}`
                  : data.mapping_version}
              </p>
            </section>

            <section className="card flex flex-col justify-between space-y-3" aria-label={tx("Your preparation")}>
              <div className="space-y-3">
                <h2>{tx("Your preparation")}</h2>
                <dl className="grid grid-cols-3 gap-2 text-sm">
                  <div className="rounded-lg bg-tint p-2">
                    <dt className="text-muted">{tx("Studied")}</dt>
                    <dd className="text-lg font-semibold">
                      {transfer.shared_studied} / {summary.shared}
                    </dd>
                  </div>
                  <div className="rounded-lg bg-tint p-2">
                    <dt className="text-muted">{tx("Tested")}</dt>
                    <dd className="text-lg font-semibold">
                      {transfer.shared_assessed} / {summary.shared}
                    </dd>
                  </div>
                  <div className="rounded-lg bg-tint p-2">
                    <dt className="text-muted">{tx("Remaining")}</dt>
                    <dd className="text-lg font-semibold">{transfer.remaining_target_leaves}</dd>
                  </div>
                </dl>
                <p className="text-sm text-muted">
                  {tx("Studied means you have covered it. It is not a test score.")}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  className={`btn ${tab === "tree" ? "btn-primary" : ""}`}
                  onClick={() => setTab("tree")}
                >
                  {tx("Topic comparison")}
                </button>
                <button
                  type="button"
                  className={`btn ${tab === "gaps" ? "btn-primary" : ""}`}
                  onClick={() => setTab("gaps")}
                >
                  {tx("Remaining topics")} ({transfer.remaining_target_leaves})
                </button>
              </div>
            </section>
          </div>

          {tab === "tree" ? (
            <div className="space-y-4">
              {/* Search & Status Filters */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="compare-search">
                    {tx("Search topics")}
                  </label>
                  <input
                    className="field"
                    id="compare-search"
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <div>
                  <label className="label" htmlFor="compare-status">
                    {tx("Filter by status")}
                  </label>
                  <select
                    className="field"
                    id="compare-status"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
                  >
                    <option value="all">{tx("All")}</option>
                    <option value="shared">{tx("Shared")}</option>
                    <option value="adaptation">{tx("Needs adaptation")}</option>
                    <option value="target_only">{tx("Only in this exam")}</option>
                    <option value="unreviewed">{tx("Not reviewed")}</option>
                  </select>
                </div>
              </div>

              {visibleBranches.length === 0 ? (
                <section className="card space-y-3">
                  <p>{tx("No topics match this filter.")}</p>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => {
                      setSearch("");
                      setStatusFilter("all");
                    }}
                  >
                    {tx("Clear filters")}
                  </button>
                </section>
              ) : (
                visibleBranches.map((b) => (
                  <details key={b.id} className="card" open={b.shared_percent !== null || Boolean(qLower) || statusFilter !== "all"}>
                    <summary className="min-h-11 py-1">
                      <span className="text-lg font-semibold">{b.title}</span>{" "}
                      <span className={`tag ${b.shared_percent === null ? "tag-due" : ""}`}>
                        {b.shared_percent === null
                          ? tx("No percentage until every topic is reviewed")
                          : tx("{n}% shared", { n: b.shared_percent })}
                      </span>
                    </summary>
                    <ul className="mt-2 divide-y divide-line">
                      {b.topics.map((t) => (
                        <li key={t.node_id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
                          <div className="min-w-0 flex-1 basis-56">
                            <Link className="link" href={`/topics/${encodeURIComponent(t.node_id)}?from=/compare`}>
                              {t.title}
                            </Link>
                            {t.matches.length > 0 && (
                              <p className="text-sm text-muted">
                                {tx("Matches: {titles}", { titles: t.matches.map((m) => m.title).join("; ") })}
                              </p>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`tag ${t.group === "unreviewed" ? "tag-due" : ""}`}>{tx(GROUPS[t.group])}</span>
                            <span className="tag">
                              {tx("Your progress")}: {tx(EVIDENCE[t.evidence])}
                            </span>
                            <button
                              type="button"
                              className="btn"
                              aria-label={`${tx("Evidence")}: ${t.title}`}
                              onClick={() => setEvidenceNodeId(t.node_id)}
                            >
                              {tx("Evidence")}
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </details>
                ))
              )}
            </div>
          ) : (
            <GapsPanel query={query} onAdded={reload} />
          )}

          {evidenceNodeId && (
            <EvidencePanel
              nodeId={evidenceNodeId}
              targetExamId={data.target.id}
              targetPaper={selected.target_paper_id ?? undefined}
              onClose={() => setEvidenceNodeId(null)}
            />
          )}
        </>
      )}
    </div>
  );
}

function EvidencePanel({
  nodeId,
  targetExamId,
  targetPaper,
  onClose,
}: {
  nodeId: string;
  targetExamId: string;
  targetPaper?: string;
  onClose: () => void;
}) {
  const tx = useText();
  const { data, error, loading, reload } = useApi<OverlapEvidenceResponse>(
    paths.overlapEvidence({ node_id: nodeId, target_exam_id: targetExamId, target_paper: targetPaper }),
  );

  return (
    <section className="card space-y-4 border-2 border-brand" aria-label={tx("Evidence")}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2>{data ? data.title : tx("Evidence")}</h2>
        <button type="button" className="btn" onClick={onClose}>
          {tx("Close")}
        </button>
      </div>

      {!data ? (
        error ? (
          <ErrorNote message={error.message} onRetry={reload} busy={loading} />
        ) : (
          <Loading label={tx("Loading")} />
        )
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <span className={`tag ${data.group === "unreviewed" ? "tag-due" : ""}`}>{tx(GROUPS[data.group])}</span>
            <span className="tag">{data.mapping_version}</span>
            {data.is_demo && <span className="tag tag-due">{tx("Sample data")}</span>}
          </div>

          {data.records.length > 0 ? (
            <ul className="space-y-3">
              {data.records.map((r, idx) => (
                <li key={`${r.source_node_id}-${idx}`} className="rounded-xl bg-tint p-3 text-sm space-y-1">
                  <p className="font-medium">
                    {r.source_title} ({tx(GROUPS[r.relation])})
                  </p>
                  {r.rationale && <p className="text-muted">{r.rationale}</p>}
                  {(r.source_locator || r.target_locator) && (
                    <p className="text-xs text-muted">
                      {[r.source_locator, r.target_locator].filter(Boolean).join(" / ")}
                    </p>
                  )}
                  <p className="text-xs text-muted">
                    {r.review_status === "reviewed"
                      ? `${r.reviewed_by ?? tx("Reviewed")}${r.reviewed_at ? ` · ${r.reviewed_at.slice(0, 10)}` : ""}`
                      : tx("Not reviewed")}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">
              {data.group === "target_only"
                ? tx("No matching topic in your main exam. Study this directly for the second exam.")
                : tx("Review pending. No approved mapping evidence yet.")}
            </p>
          )}

          <div className="space-y-2">
            <h3 className="font-medium">
              {tx("Verified practice questions")} ({data.questions.length})
            </h3>
            {data.questions.length > 0 ? (
              <ul className="space-y-2 text-sm">
                {data.questions.slice(0, 3).map((q) => (
                  <li key={q.id} className="rounded-lg border border-line p-2.5">
                    <p>{q.stem}</p>
                    <p className="mt-1 text-xs text-muted">
                      {tx(q.source_label)} · {q.source_ref} · {q.key_status}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">{tx("No verified questions linked to this topic yet.")}</p>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <Link className="btn btn-primary" href={`/topics/${encodeURIComponent(data.node_id)}?from=/compare`}>
              {tx("Open the topic")}
            </Link>
            {data.questions.length > 0 && (
              <Link className="btn" href="/tests">
                {tx("Practice in Tests")}
              </Link>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

function GapsPanel({
  query,
  onAdded,
}: {
  query: { target_exam_id?: string; target_paper?: string; node_id?: string };
  onAdded: () => void;
}) {
  const tx = useText();
  const { data, error, loading, reload } = useApi<OverlapGapsResponse>(paths.overlapGaps(query));
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [preview, setPreview] = useState<OverlapPlanPreviewResponse | null>(null);
  const [doneMsg, setDoneMsg] = useState<string | null>(null);
  const action = useAction();

  if (!data) {
    return error ? <ErrorNote message={error.message} onRetry={reload} busy={loading} /> : <Loading label={tx("Loading")} />;
  }

  const toggle = (id: string) => {
    setPreview(null);
    setDoneMsg(null);
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const runPreview = async (confirm: boolean) => {
    if (!selectedIds.length) return;
    await action.run(async () => {
      const res = await api.previewOverlapPlan({ node_ids: selectedIds, confirm });
      if (confirm) {
        setPreview(null);
        setSelectedIds([]);
        setDoneMsg(tx("Added {n} topics to Today. Your primary exam goal did not change.", { n: res.added }));
        reload();
        onAdded();
      } else {
        setPreview(res);
      }
    });
  };

  return (
    <section className="card space-y-4" aria-label={tx("Remaining topics")}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2>
          {tx("Remaining topics")} ({data.remaining_count})
        </h2>
        <button
          type="button"
          className="btn btn-primary"
          disabled={action.busy || selectedIds.length === 0}
          onClick={() => void runPreview(false)}
        >
          {tx("Preview adding to Today")} ({selectedIds.length})
        </button>
      </div>

      {doneMsg && (
        <p role="status" className="rounded-xl bg-tint p-3 text-brand">
          {doneMsg}
        </p>
      )}
      {action.error && <ErrorNote message={action.error} />}

      {preview && (
        <div className="rounded-xl border-2 border-brand bg-tint p-4 space-y-3" role="status">
          <p className="font-medium">
            {tx("Plan preview: {m} min total. Your primary exam goal will not change.", { m: preview.total_minutes })}
          </p>
          <ul className="list-disc pl-5 text-sm">
            {preview.items.map((i) => (
              <li key={i.node_id}>
                {i.title} ({i.minutes} {tx("min")}){i.already_planned ? ` — ${tx("Already on Today")}` : ""}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" disabled={action.busy} onClick={() => void runPreview(true)}>
              {tx("Confirm and add")}
            </button>
            <button type="button" className="btn" disabled={action.busy} onClick={() => setPreview(null)}>
              {tx("Cancel")}
            </button>
          </div>
        </div>
      )}

      {data.items.length === 0 ? (
        <p className="text-muted">{tx("Nothing remaining in this scope.")}</p>
      ) : (
        <ul className="divide-y divide-line">
          {data.items.map((item) => (
            <li key={item.node_id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <label className="flex min-w-0 flex-1 items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  className="mt-1 size-5 shrink-0"
                  checked={selectedIds.includes(item.node_id)}
                  disabled={item.already_planned}
                  onChange={() => toggle(item.node_id)}
                />
                <span className="min-w-0">
                  <span className="block font-medium">{item.title}</span>
                  <span className="block text-sm text-muted">
                    {item.branch_title} · {item.minutes} {tx("min")}
                    {item.already_planned ? ` · ${tx("Already on Today")}` : ""}
                  </span>
                </span>
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`tag ${item.group === "unreviewed" ? "tag-due" : ""}`}>{tx(GROUPS[item.group])}</span>
                <Link className="btn" href={`/topics/${encodeURIComponent(item.node_id)}?from=/compare`}>
                  {tx(ACTION_LABELS[item.action_kind])}
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
