import { NextResponse } from "next/server";
import { ZodError, type ZodType } from "zod";
import { getUser, type SessionUser } from "./auth";
import { HttpError } from "./errors";

function fail(status: number, code: string, message: string) {
  return NextResponse.json({ error: { code, message } }, { status });
}

/** Rejects cross-site writes. Browsers always send Origin on these requests. */
function assertSameOrigin(req: Request) {
  if (req.method === "GET") return;
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) {
    throw new HttpError(403, "bad_origin", "This request came from another site.");
  }
}

async function respond(req: Request, run: () => Promise<unknown>) {
  try {
    assertSameOrigin(req);
    const res = NextResponse.json(await run());
    res.headers.set("Cache-Control", "private, no-store");
    return res;
  } catch (e) {
    if (e instanceof HttpError) return fail(e.status, e.code, e.message);
    if (e instanceof ZodError) return fail(422, "invalid_input", e.issues[0]?.message ?? "Check the values you entered.");
    // Log the error type only. Messages can contain personal data.
    console.error(`[api] ${req.method} ${new URL(req.url).pathname} failed:`, e instanceof Error ? e.name : "unknown");
    return fail(500, "server_error", "Something went wrong on our side. Try again.");
  }
}

export const open = (fn: (req: Request) => Promise<unknown>) => (req: Request) => respond(req, () => fn(req));

/** Identity always comes from the session, never from the request body or URL. */
export function authed<P = object>(fn: (user: SessionUser, params: P, req: Request) => Promise<unknown>) {
  return (req: Request, ctx: { params: Promise<P> }) =>
    respond(req, async () => {
      const user = await getUser();
      if (!user) throw new HttpError(401, "unauthenticated", "Your session has ended. Sign in again.");
      return fn(user, await ctx.params, req);
    });
}

export async function readBody<T>(req: Request, schema: ZodType<T>): Promise<T> {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    throw new HttpError(400, "bad_json", "The request body is not valid JSON.");
  }
  return schema.parse(json);
}
