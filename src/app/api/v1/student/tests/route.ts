import { authed, readBody } from "@/server/http";
import { createSchema, createTest } from "@/server/tests";

export const POST = authed(async (user, _params, req) => createTest(user.id, await readBody(req, createSchema)));
