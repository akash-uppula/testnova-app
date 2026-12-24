import { authed } from "@/server/http";
import { getResult } from "@/server/tests";

export const GET = authed<{ id: string }>((user, { id }) => getResult(user.id, id));
