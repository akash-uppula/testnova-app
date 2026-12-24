import { authed } from "@/server/http";
import { getTest } from "@/server/tests";

export const GET = authed<{ id: string }>((user, { id }) => getTest(user.id, id));
