import { authed } from "@/server/http";
import { getTopic } from "@/server/syllabus";

export const GET = authed<{ node_id: string }>((user, { node_id }) => getTopic(user.id, node_id));
