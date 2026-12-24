import { authed } from "@/server/http";
import { submitTest } from "@/server/tests";

export const POST = authed<{ id: string }>((user, { id }) => submitTest(user.id, id));
