import { authed, readBody } from "@/server/http";
import { snoozeSchema, snoozeTask } from "@/server/tasks";

export const POST = authed<{ id: string }>(async (user, { id }, req) =>
  snoozeTask(user.id, id, (await readBody(req, snoozeSchema)).until),
);
