import { logout } from "@/server/auth";
import { open } from "@/server/http";

export const POST = open(() => logout());
