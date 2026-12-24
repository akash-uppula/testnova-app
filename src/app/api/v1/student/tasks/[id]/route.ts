import { authed, readBody } from "@/server/http";
import { editTask, taskSchema } from "@/server/tasks";

export const PATCH = authed<{ id: string }>(async (user, { id }, req) => editTask(user.id, id, await readBody(req, taskSchema)));
