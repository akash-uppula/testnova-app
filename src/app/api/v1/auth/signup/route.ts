import { signup, signupSchema } from "@/server/auth";
import { open, readBody } from "@/server/http";

export const POST = open(async (req) => signup(await readBody(req, signupSchema)));
