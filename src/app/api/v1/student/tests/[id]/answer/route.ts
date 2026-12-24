import { authed, readBody } from "@/server/http";
import { answerSchema, saveAnswer } from "@/server/tests";

export const POST = authed<{ id: string }>(async (user, { id }, req) =>
  saveAnswer(user.id, id, await readBody(req, answerSchema)),
);
