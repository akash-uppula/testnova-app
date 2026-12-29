import { authed, readBody } from "@/server/http";
import { planPreviewSchema, previewOverlapPlan } from "@/server/overlap";

export const POST = authed(async (user, _params, req) => previewOverlapPlan(user.id, await readBody(req, planPreviewSchema)));
