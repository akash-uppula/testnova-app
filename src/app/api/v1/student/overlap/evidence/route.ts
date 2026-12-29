import { authed } from "@/server/http";
import { getOverlapEvidence } from "@/server/overlap";

export const GET = authed((user, _params, req) => {
  const sp = new URL(req.url).searchParams;
  return getOverlapEvidence(user.id, sp.get("node_id") ?? "", {
    target_exam_id: sp.get("target_exam_id"),
    source_paper: sp.get("source_paper"),
    target_paper: sp.get("target_paper"),
  });
});
