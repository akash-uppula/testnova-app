import { authed } from "@/server/http";
import { completeTask } from "@/server/tasks";

export const POST = authed<{ id: string }>((user, { id }) => completeTask(user.id, id));
