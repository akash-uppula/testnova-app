"use client";

import Link from "next/link";
import { useState } from "react";
import { paths, type OverlapResponse } from "@/lib/api-client";
import { useText } from "./language";
import { ErrorNote, Loading } from "./ui";
import { useApi } from "./use-api";

const GROUPS = { shared: "Shared", adaptation: "Needs adaptation", target_only: "Only in this exam", unreviewed: "Not reviewed" };
const EVIDENCE = { studied: "Studied", tested: "Tested", unknown: "Unknown" };

export function CompareView() {
  const tx = useText();
  const [target, setTarget] = useState<string>();
  const { data, error, loading, reload } = useApi<OverlapResponse>(paths.overlap(target));
  if (!data) {
    return error
      ? <ErrorNote message={`${tx("The comparison did not load.")} ${error.message}`} onRetry={reload} busy={loading} />
      : <Loading label={tx("Loading")} />;
  }
  return (
    <div className="space-y-6">
      <div>
        <h1>{tx("Compare exams")}</h1>
        <p className="mt-2 max-w-prose text-muted">
          {tx("See which topics of a second exam you already meet in {exam}. This compares syllabuses. It does not measure how prepared you are.", { exam: tx(data.source.name) })}
        </p>
      </div>
      <div className="sm:max-w-sm">
        <label className="label" htmlFor="target">{tx("Second exam")}</label>
        <select className="field" id="target" value={data.target?.id ?? ""} onChange={(e) => setTarget(e.target.value || undefined)}>
          {!data.target && <option value="">{tx("Choose an exam")}</option>}
          {data.exams.map((e) => <option key={e.id} value={e.id}>{tx(e.name)}</option>)}
        </select>
      </div>
      {data.branches.map((b) => (
        <details key={b.id} className="card" open={b.shared_percent !== null}>
          <summary className="min-h-11 py-1">
            <span className="text-lg font-semibold">{b.title}</span>{" "}
            <span className={`tag ${b.shared_percent === null ? "tag-due" : ""}`}>
              {b.shared_percent === null ? tx("No percentage until every topic is reviewed") : tx("{n}% shared", { n: b.shared_percent })}
            </span>
          </summary>
          <ul className="mt-2 divide-y divide-line">
            {b.topics.map((t) => (
              <li key={t.node_id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3">
                <div className="min-w-0">
                  <Link className="link" href={`/topics/${encodeURIComponent(t.node_id)}?from=/compare`}>{t.title}</Link>
                  {t.matches.length > 0 && <p className="text-sm text-muted">{tx("Matches: {titles}", { titles: t.matches.map((m) => m.title).join("; ") })}</p>}
                </div>
                <span className="flex gap-2">
                  <span className={`tag ${t.group === "unreviewed" ? "tag-due" : ""}`}>{tx(GROUPS[t.group])}</span>
                  <span className="tag">{tx("Your progress")}: {tx(EVIDENCE[t.evidence])}</span>
                </span>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  );
}
