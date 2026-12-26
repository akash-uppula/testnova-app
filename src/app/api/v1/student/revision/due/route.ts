import { authed } from "@/server/http";
import { getRevision } from "@/server/revision";

export const GET = authed((user) => getRevision(user.id));
