import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { db } from "./db";
import { HttpError } from "./errors";
import { hashPassword, verifyPassword } from "./password";

const COOKIE = "testnova_session";
const DAYS = 14;

export type SessionUser = { id: string; name: string; email: string };

const email = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address."));
export const loginSchema = z.object({ email, password: z.string().min(1, "Enter your password.").max(200) });
export const signupSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(80),
  email,
  password: z.string().min(8, "Use at least 8 characters for the password.").max(200),
});

const digest = (token: string) => createHash("sha256").update(token).digest("hex");

export async function findSessionUser(token: string | undefined): Promise<SessionUser | null> {
  if (!token) return null;
  const session = await db.session.findUnique({
    where: { id: digest(token) },
    select: { expiresAt: true, user: { select: { id: true, name: true, email: true } } },
  });
  return session && session.expiresAt > new Date() ? session.user : null;
}

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + DAYS * 86_400_000);
  await db.session.deleteMany({ where: { userId, expiresAt: { lt: new Date() } } });
  await db.session.create({ data: { id: digest(token), userId, expiresAt } });
  return { token, expiresAt };
}

export async function getUser() {
  return findSessionUser((await cookies()).get(COOKIE)?.value);
}

async function signIn(userId: string) {
  const { token, expiresAt } = await createSession(userId);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

let decoyHash: Promise<string> | undefined;

export async function login(input: z.infer<typeof loginSchema>) {
  const user = await db.user.findUnique({ where: { email: input.email } });
  // Always do the hashing work, so timing does not reveal which emails exist.
  const ok = await verifyPassword(input.password, user?.passwordHash ?? (await (decoyHash ??= hashPassword("decoy"))));
  if (!user || !ok) throw new HttpError(401, "bad_credentials", "That email and password do not match.");
  await signIn(user.id);
  return { ok: true };
}

export async function signup(input: z.infer<typeof signupSchema>) {
  const passwordHash = await hashPassword(input.password);
  try {
    const user = await db.user.create({ data: { name: input.name, email: input.email, passwordHash } });
    await signIn(user.id);
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      throw new HttpError(409, "email_taken", "An account with this email already exists. Sign in instead.");
    }
    throw e;
  }
  return { ok: true };
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.session.deleteMany({ where: { id: digest(token) } });
  jar.delete(COOKIE);
  return { ok: true };
}
