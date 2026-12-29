import { authed } from "@/server/http";
import { getOverlapGaps } from "@/server/overlap";

export const GET = authed((user, _params, req) => {
  const sp = new URL(req.url).searchParams;
  return getOverlapGaps(user.id, {
    target_exam_id: sp.get("target_exam_id"),
    source_paper: sp.get("source_paper"),
    target_paper: sp.get("target_paper"),
    node_id: sp.get("node_id"),
  });
});
