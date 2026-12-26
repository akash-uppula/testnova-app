import { authed } from "@/server/http";
import { getOverlap } from "@/server/overlap";

export const GET = authed((user, _params, req) => getOverlap(user.id, new URL(req.url).searchParams.get("target_exam_id")));
