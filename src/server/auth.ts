import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { db } from "./db";
import { HttpError } from "./errors";
import { appUrl, sendMail } from "./mail";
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
  await signIn(await checkPassword(input));
  return { ok: true };
}

/** Returns the user ID, or throws. Locks by email address, so it never shows which accounts exist. */
export async function checkPassword(input: z.infer<typeof loginSchema>, now = new Date()) {
  const id = digest(input.email);
  const throttle = await db.loginThrottle.findUnique({ where: { id } });
  if (throttle?.lockedUntil && throttle.lockedUntil > now) {
    throw new HttpError(429, "too_many_attempts", "Too many wrong passwords. Try again in 15 minutes.");
  }
  const user = await db.user.findUnique({ where: { email: input.email } });
  // Always do the hashing work, so timing does not reveal which emails exist.
  const ok = await verifyPassword(input.password, user?.passwordHash ?? (await (decoyHash ??= hashPassword("decoy"))));
  if (!user || !ok) {
    // A finished lockout starts a fresh count. Incrementing in the database counts parallel guesses too.
    if (throttle?.lockedUntil) await db.loginThrottle.update({ where: { id }, data: { failures: 0, lockedUntil: null } });
    const { failures } = await db.loginThrottle.upsert({ where: { id }, create: { id, failures: 1 }, update: { failures: { increment: 1 } } });
    if (failures >= MAX_FAILED_LOGINS) await db.loginThrottle.update({ where: { id }, data: { lockedUntil: new Date(now.getTime() + LOCKOUT_MS) } });
    throw new HttpError(401, "bad_credentials", "That email and password do not match.");
  }
  await db.loginThrottle.deleteMany({ where: { id } });
  return user.id;
}

/** Emails a link. Outside production the link is also returned, so the flow works without a mail server. */
async function sendLink(kind: "verify" | "reset", user: { id: string; email: string }) {
  const token = randomBytes(24).toString("base64url");
  const verify = kind === "verify";
  const data = { id: digest(token), userId: user.id, expiresAt: new Date(Date.now() + (verify ? 24 : 1) * 3_600_000) };
  if (verify) await db.emailVerificationToken.create({ data });
  else await db.passwordResetToken.create({ data });
  const path = `/${verify ? "verify-email" : "reset-password"}?token=${token}`;
  await sendMail(
    user.email,
    verify ? "Confirm your TestNova email" : "Reset your TestNova password",
    verify
      ? `Open this link within 24 hours to confirm your email address:\n\n${appUrl(path)}`
      : `Open this link within 1 hour to choose a new password:\n\n${appUrl(path)}\n\nIf you did not ask for this, ignore this email.`,
  );
  return process.env.NODE_ENV === "production" ? undefined : path;
}

export async function resendVerification(user: SessionUser) {
  if (user.emailVerifiedAt) return { ok: true };
  const recent = await db.emailVerificationToken.count({ where: { userId: user.id, expiresAt: { gt: new Date(Date.now() + 24 * 3_600_000 - 60_000) } } });
  if (recent) throw new HttpError(429, "wait", "A link was sent less than a minute ago. Check your inbox first.");
  const link = await sendLink("verify", user);
  return { ok: true, ...(link && { dev_verify_url: link }) };
}

export async function signup(input: z.infer<typeof signupSchema>) {
  const passwordHash = await hashPassword(input.password);
  try {
    const user = await db.user.create({ data: { name: input.name, email: input.email, passwordHash } });
    await signIn(user.id);
    const link = await sendLink("verify", user);
    return { ok: true, ...(link && { dev_verify_url: link }) };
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
  const recent = await db.passwordResetToken.count({ where: { userId: user.id, usedAt: null, expiresAt: { gt: new Date(Date.now() + 3_600_000 - 60_000) } } });
  if (recent) return { ok: true }; // One mail a minute is enough.
  const link = await sendLink("reset", user);
  return { ok: true, ...(link && { dev_reset_url: link }) };
}

export async function resetPassword(input: z.infer<typeof resetSchema>) {
  const row = await db.passwordResetToken.findUnique({ where: { id: digest(input.token) }, include: { user: true } });
  if (!row || row.usedAt || row.expiresAt <= new Date()) {
    throw new HttpError(400, "invalid_token", "This reset link has expired or was already used.");
  }
  const passwordHash = await hashPassword(input.password);
  await db.$transaction([
    db.user.update({ where: { id: row.userId }, data: { passwordHash } }),
    db.loginThrottle.deleteMany({ where: { id: digest(row.user.email) } }),
    // Any other open reset link stops working too.
    db.passwordResetToken.updateMany({ where: { userId: row.userId, usedAt: null }, data: { usedAt: new Date() } }),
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
