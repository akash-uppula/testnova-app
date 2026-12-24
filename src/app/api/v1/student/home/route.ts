import { authed } from "@/server/http";
import { getHome } from "@/server/tasks";

export const GET = authed((user) => getHome(user.id));
