import { z } from "zod";
import { authed, readBody } from "@/server/http";
import { setDone } from "@/server/syllabus";

const schema = z.object({ done: z.boolean() });

export const PUT = authed<{ node_id: string }>(async (user, { node_id }, req) =>
  setDone(user.id, node_id, (await readBody(req, schema)).done),
);
