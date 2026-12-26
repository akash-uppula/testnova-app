import { resetPassword, resetSchema } from "@/server/auth";
import { open, readBody } from "@/server/http";

export const POST = open(async (req) => resetPassword(await readBody(req, resetSchema)));
