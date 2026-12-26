import { forgotSchema, requestPasswordReset } from "@/server/auth";
import { open, readBody } from "@/server/http";

export const POST = open(async (req) => requestPasswordReset(await readBody(req, forgotSchema)));
