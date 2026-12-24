import { login, loginSchema } from "@/server/auth";
import { open, readBody } from "@/server/http";

export const POST = open(async (req) => login(await readBody(req, loginSchema)));
