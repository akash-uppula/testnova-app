import { authed, readBody } from "@/server/http";
import { snoozeRevision } from "@/server/revision";
import { snoozeSchema } from "@/server/tasks";

export const POST = authed<{ id: string }>(async (user, { id }, req) =>
  snoozeRevision(user.id, id, (await readBody(req, snoozeSchema)).until),
);
