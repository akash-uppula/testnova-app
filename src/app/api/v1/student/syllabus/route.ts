import { authed } from "@/server/http";
import { getSyllabus } from "@/server/syllabus";

export const GET = authed((user, _params, req) => {
  const q = new URL(req.url).searchParams;
  return getSyllabus(user.id, { examId: q.get("exam_id"), paperId: q.get("paper_id"), versionId: q.get("version_id") });
});
