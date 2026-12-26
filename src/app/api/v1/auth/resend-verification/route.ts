import { resendVerification } from "@/server/auth";
import { authed } from "@/server/http";

export const POST = authed((user) => resendVerification(user));
