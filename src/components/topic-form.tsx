"use client";

import { useId } from "react";
import { paths, type SyllabusResponse } from "@/lib/api-client";
import { ErrorNote } from "./ui";
import { useAction, useApi } from "./use-api";
import { useText } from "./language";

/** Picks a topic and a length. Used to add a task and to edit one. */
export function TopicForm({ examId, initial, submitLabel, onSubmit, onCancel }: {
  examId: string;
  initial?: { node_id: string; minutes: number };
  submitLabel: string;
  onSubmit: (v: { node_id: string; minutes: number }) => Promise<unknown>;
  onCancel?: () => void;
}) {
  const tx = useText();
  const id = useId();
  const { data, error, loading, reload } = useApi<SyllabusResponse>(paths.syllabus({ exam_id: examId }));
  const action = useAction();

  if (error && !data) return <ErrorNote message={`${tx("Topics did not load.")} ${error.message}`} onRetry={reload} busy={loading} />;
  if (!data) return <p role="status" className="text-muted">{tx("Loading topics…")}</p>;

  const leaves = data.nodes.filter((n) => n.is_leaf);
  const preferred = initial?.node_id ?? leaves.find((n) => !n.done && n.review_status === "reviewed")?.id;

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        void action.run(() => onSubmit({ node_id: String(f.get("node")), minutes: Number(f.get("minutes")) }));
      }}
    >
      <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
        <div>
          <label className="label" htmlFor={`${id}-node`}>{tx("Topic")}</label>
          <select className="field" id={`${id}-node`} name="node" defaultValue={preferred} required>
            {leaves.map((n) => <option key={n.id} value={n.id}>{n.title}{n.done ? ` (${tx("studied")})` : ""}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor={`${id}-minutes`}>{tx("Minutes")}</label>
          <input className="field" id={`${id}-minutes`} name="minutes" type="number" min={5} max={240} required defaultValue={initial?.minutes ?? 25} />
        </div>
      </div>
      {action.error && <ErrorNote message={`${tx("Not saved.")} ${action.error}`} />}
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-primary" disabled={action.busy}>{action.busy ? tx("Saving…") : submitLabel}</button>
        {onCancel && <button type="button" className="btn" onClick={onCancel}>{tx("Cancel")}</button>}
      </div>
    </form>
  );
}
