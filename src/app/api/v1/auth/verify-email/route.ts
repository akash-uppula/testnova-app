import { verifyEmail, verifyEmailSchema } from "@/server/auth";
import { open, readBody } from "@/server/http";

export const POST = open(async (req) => verifyEmail(await readBody(req, verifyEmailSchema)));
