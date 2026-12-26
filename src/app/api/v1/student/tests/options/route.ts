import { authed } from "@/server/http";
import { getTestOptions } from "@/server/tests";

export const GET = authed((user) => getTestOptions(user.id));
