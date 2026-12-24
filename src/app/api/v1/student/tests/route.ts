import { authed, readBody } from "@/server/http";
import { createSchema, startDiagnostic } from "@/server/tests";

export const POST = authed(async (user, _params, req) => {
  await readBody(req, createSchema);
  return startDiagnostic(user.id);
});
