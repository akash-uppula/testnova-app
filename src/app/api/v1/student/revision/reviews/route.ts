import { authed, readBody } from "@/server/http";
import { reviewItem, reviewSchema } from "@/server/revision";

export const POST = authed(async (user, _params, req) => reviewItem(user.id, await readBody(req, reviewSchema)));
