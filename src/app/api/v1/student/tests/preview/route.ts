import { authed, readBody } from "@/server/http";
import { previewSchema, previewTest } from "@/server/tests";

export const POST = authed(async (user, _params, req) => previewTest(user.id, await readBody(req, previewSchema)));
