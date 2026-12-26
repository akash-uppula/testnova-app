"use client";

import Link from "next/link";
import { api } from "@/lib/api-client";
import { useAction } from "./use-api";
import { LanguagePicker, useText } from "./language";
import { ErrorNote } from "./ui";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const tx = useText();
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
        <div className="mb-6 flex items-center justify-between"><p className="text-xl font-semibold text-brand">TestNova</p><LanguagePicker /></div>
        <h1>{signup ? tx("Create your account") : tx("Sign in")}</h1>
      </div>
      <form method="post" onSubmit={submit} className="space-y-4">
        {signup && (
          <div>
            <label className="label" htmlFor="name">{tx("Name")}</label>
            <input className="field" id="name" name="name" autoComplete="name" required maxLength={80} />
          </div>
        )}
        <div>
          <label className="label" htmlFor="email">{tx("Email")}</label>
          <input className="field" id="email" name="email" type="email" autoComplete="email" required />
        </div>
        <div>
          <label className="label" htmlFor="password">{tx("Password")}</label>
          <input
            className="field" id="password" name="password" type="password" required
            minLength={signup ? 8 : undefined} autoComplete={signup ? "new-password" : "current-password"}
            aria-describedby={signup ? "password-help" : undefined}
          />
          {signup && <p id="password-help" className="mt-1.5 text-sm text-muted">{tx("At least 8 characters.")}</p>}
        </div>
        {error && <ErrorNote message={error} />}
        <button className="btn btn-primary w-full" disabled={busy}>
          {signup ? (busy ? tx("Creating account…") : tx("Create account")) : busy ? tx("Signing in…") : tx("Sign in")}
        </button>
      </form>
      <p className="flex flex-wrap items-center justify-between gap-2">
        <span>
          {signup ? tx("Already have an account?") + " " : tx("New to TestNova?") + " "}
          <Link className="link" href={signup ? "/login" : "/signup"}>{signup ? tx("Sign in") : tx("Create an account")}</Link>
        </span>
        {!signup && <Link className="link" href="/forgot-password">{tx("Forgot password?")}</Link>}
      </p>
    </main>
  );
}
