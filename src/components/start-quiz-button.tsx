"use client";

import { useRouter } from "next/navigation";
import { api } from "@/lib/api-client";
import { useAction } from "./use-api";
import { useText } from "./language";

export function StartQuizButton({ label, from, primary }: { label: string; from: string; primary?: boolean }) {
  const tx = useText();
  const router = useRouter();
  const { busy, error, run } = useAction();
  return (
    <div>
      <button
        type="button" className={`btn ${primary ? "btn-primary" : ""}`} disabled={busy}
        onClick={() => run(async () => {
          const { attempt_id } = await api.startDiagnostic();
          router.push(`/diagnostic/${attempt_id}?from=${encodeURIComponent(from)}`);
        })}
      >
        {busy ? tx("Opening…") : label}
      </button>
      {error && <p role="alert" className="mt-2 text-danger">{error}</p>}
    </div>
  );
}
