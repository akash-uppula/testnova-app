import { authed, readBody } from "@/server/http";
import { addTask, taskSchema } from "@/server/tasks";

export const POST = authed(async (user, _params, req) => addTask(user.id, await readBody(req, taskSchema)));
