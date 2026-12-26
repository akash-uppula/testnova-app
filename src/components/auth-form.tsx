"use client";

import Link from "next/link";
import { api } from "@/lib/api-client";
import { useAction } from "./use-api";
import { ErrorNote } from "./ui";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const { busy, error, run } = useAction();
  const signup = mode === "signup";

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email"));
    const password = String(f.get("password"));
    const ok = await run(() => (signup ? api.signup({ name: String(f.get("name")), email, password }) : api.login({ email, password })));
    // A full load clears anything cached for a previous learner on this device.
    if (ok) window.location.assign("/today");
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 px-4 py-10">
      <div>
        <p className="mb-6 text-xl font-semibold text-brand">TestNova</p>
        <h1>{signup ? "Create your account" : "Sign in"}</h1>
      </div>
      <form onSubmit={submit} className="space-y-4">
        {signup && (
          <div>
            <label className="label" htmlFor="name">Name</label>
            <input className="field" id="name" name="name" autoComplete="name" required maxLength={80} />
          </div>
        )}
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input className="field" id="email" name="email" type="email" autoComplete="email" required />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input
            className="field" id="password" name="password" type="password" required
            minLength={signup ? 8 : undefined} autoComplete={signup ? "new-password" : "current-password"}
            aria-describedby={signup ? "password-help" : undefined}
          />
          {signup && <p id="password-help" className="mt-1.5 text-sm text-muted">At least 8 characters.</p>}
        </div>
        {error && <ErrorNote message={error} />}
        <button className="btn btn-primary w-full" disabled={busy}>
          {signup ? (busy ? "Creating account…" : "Create account") : busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
      <p className="flex flex-wrap items-center justify-between gap-2">
        <span>
          {signup ? "Already have an account? " : "New to TestNova? "}
          <Link className="link" href={signup ? "/login" : "/signup"}>{signup ? "Sign in" : "Create an account"}</Link>
        </span>
        {!signup && <Link className="link" href="/forgot-password">Forgot password?</Link>}
      </p>
    </main>
  );
}
