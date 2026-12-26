import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { db } from "./db";
import { HttpError } from "./errors";
import { hashPassword, verifyPassword } from "./password";

const COOKIE = "testnova_session";
const DAYS = 14;
const MAX_FAILED_LOGINS = 5;
const LOCKOUT_MS = 15 * 60_000;

export type SessionUser = { id: string; name: string; email: string; emailVerifiedAt: Date | null };

const email = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address."));
export const loginSchema = z.object({ email, password: z.string().min(1, "Enter your password.").max(200) });
export const signupSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(80),
  email,
  password: z.string().min(8, "Use at least 8 characters for the password.").max(200),
});
export const forgotSchema = z.object({ email });
export const resetSchema = z.object({
  token: z.string().min(1, "Reset link is invalid."),
  password: z.string().min(8, "Use at least 8 characters for the password.").max(200),
});
export const verifyEmailSchema = z.object({ token: z.string().min(1, "Verification link is invalid.") });

const digest = (token: string) => createHash("sha256").update(token).digest("hex");

export async function findSessionUser(token: string | undefined): Promise<SessionUser | null> {
  if (!token) return null;
  const session = await db.session.findUnique({
    where: { id: digest(token) },
    select: { expiresAt: true, user: { select: { id: true, name: true, email: true, emailVerifiedAt: true } } },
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
  const now = new Date();
  if (user?.lockedUntil && user.lockedUntil > now) {
    const mins = Math.max(1, Math.ceil((user.lockedUntil.getTime() - now.getTime()) / 60_000));
    throw new HttpError(429, "too_many_attempts", `Too many wrong passwords. Try again in ${mins} ${mins === 1 ? "minute" : "minutes"}.`);
  }
  // Always do the hashing work, so timing does not reveal which emails exist.
  const ok = await verifyPassword(input.password, user?.passwordHash ?? (await (decoyHash ??= hashPassword("decoy"))));
  if (!user || !ok) {
    if (user) {
      const nextFails = user.failedLoginAttempts + 1;
      await db.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: nextFails,
          lockedUntil: nextFails >= MAX_FAILED_LOGINS ? new Date(now.getTime() + LOCKOUT_MS) : null,
        },
      });
    }
    throw new HttpError(401, "bad_credentials", "That email and password do not match.");
  }
  if (user.failedLoginAttempts > 0 || user.lockedUntil) {
    await db.user.update({ where: { id: user.id }, data: { failedLoginAttempts: 0, lockedUntil: null } });
  }
  await signIn(user.id);
  return { ok: true };
}

export async function signup(input: z.infer<typeof signupSchema>) {
  const passwordHash = await hashPassword(input.password);
  try {
    const user = await db.user.create({ data: { name: input.name, email: input.email, passwordHash } });
    const rawToken = randomBytes(24).toString("base64url");
    await db.emailVerificationToken.create({
      data: { id: digest(rawToken), userId: user.id, expiresAt: new Date(Date.now() + 24 * 3_600_000) },
    });
    await signIn(user.id);
    return {
      ok: true,
      ...(process.env.NODE_ENV !== "production" ? { dev_verify_url: `/verify-email?token=${rawToken}` } : {}),
    };
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      throw new HttpError(409, "email_taken", "An account with this email already exists. Sign in instead.");
    }
    throw e;
  }
}

export async function requestPasswordReset(input: z.infer<typeof forgotSchema>) {
  const user = await db.user.findUnique({ where: { email: input.email } });
  if (!user) return { ok: true };
  const rawToken = randomBytes(24).toString("base64url");
  await db.passwordResetToken.create({
    data: { id: digest(rawToken), userId: user.id, expiresAt: new Date(Date.now() + 3_600_000) },
  });
  return {
    ok: true,
    ...(process.env.NODE_ENV !== "production" ? { dev_reset_url: `/reset-password?token=${rawToken}` } : {}),
  };
}

export async function resetPassword(input: z.infer<typeof resetSchema>) {
  const row = await db.passwordResetToken.findUnique({ where: { id: digest(input.token) } });
  if (!row || row.usedAt || row.expiresAt <= new Date()) {
    throw new HttpError(400, "invalid_token", "This reset link has expired or was already used.");
  }
  const passwordHash = await hashPassword(input.password);
  await db.$transaction([
    db.user.update({ where: { id: row.userId }, data: { passwordHash, failedLoginAttempts: 0, lockedUntil: null } }),
    db.passwordResetToken.update({ where: { id: row.id }, data: { usedAt: new Date() } }),
    db.session.deleteMany({ where: { userId: row.userId } }),
  ]);
  return { ok: true };
}

export async function verifyEmail(input: z.infer<typeof verifyEmailSchema>) {
  const row = await db.emailVerificationToken.findUnique({ where: { id: digest(input.token) } });
  if (!row || row.usedAt || row.expiresAt <= new Date()) {
    throw new HttpError(400, "invalid_token", "This verification link has expired or was already used.");
  }
  await db.$transaction([
    db.user.update({ where: { id: row.userId }, data: { emailVerifiedAt: new Date() } }),
    db.emailVerificationToken.update({ where: { id: row.id }, data: { usedAt: new Date() } }),
  ]);
  return { ok: true };
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.session.deleteMany({ where: { id: digest(token) } });
  jar.delete(COOKIE);
  return { ok: true };
}
