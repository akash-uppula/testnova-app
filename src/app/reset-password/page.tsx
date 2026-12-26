"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { api } from "@/lib/api-client";
import { ErrorNote, Loading } from "@/components/ui";
import { useAction } from "@/components/use-api";

function ResetForm() {
  const token = useSearchParams().get("token") ?? "";
  const { busy, error, run } = useAction();
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const password = String(new FormData(e.currentTarget).get("password"));
    if (await run(() => api.resetPassword({ token, password }))) setDone(true);
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 px-4 py-10">
      <div>
        <p className="mb-6 text-xl font-semibold text-brand">TestNova</p>
        <h1>Choose a new password</h1>
      </div>
      {done ? (
        <div className="card space-y-3" role="status">
          <p>Your password has been updated. Sign in with your new password.</p>
          <Link className="btn btn-primary" href="/login">Sign in</Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label" htmlFor="password">New password</label>
            <input className="field" id="password" name="password" type="password" minLength={8} required autoComplete="new-password" />
            <p className="mt-1.5 text-sm text-muted">At least 8 characters.</p>
          </div>
          {error && <ErrorNote message={error} />}
          <button className="btn btn-primary w-full" disabled={busy || !token}>{busy ? "Updating…" : "Update password"}</button>
        </form>
      )}
    </main>
  );
}

export default function ResetPasswordPage() {
  return <Suspense fallback={<Loading label="Loading" />}><ResetForm /></Suspense>;
}
