"use client";

import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api-client";
import { ErrorNote } from "@/components/ui";
import { useAction } from "@/components/use-api";
import { useText } from "@/components/language";

export default function ForgotPasswordPage() {
  const tx = useText();
  const { busy, error, run } = useAction();
  const [done, setDone] = useState<{ devUrl?: string } | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email"));
    await run(async () => {
      const res = await api.forgotPassword({ email });
      setDone({ devUrl: res.dev_reset_url });
    });
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 px-4 py-10">
      <div>
        <p className="mb-6 text-xl font-semibold text-brand">TestNova</p>
        <h1>{tx("Reset your password")}</h1>
      </div>
      {done ? (
        <div className="card space-y-3" role="status">
          <p>{tx("If an account exists for that email, we have sent a reset link. It works for 1 hour.")}</p>
          {done.devUrl && (
            <p className="text-sm text-muted">
              {tx("Local dev link:")}{" "}<Link className="link" href={done.devUrl}>{tx("Open reset page")}</Link>
            </p>
          )}
          <Link className="btn" href="/login">{tx("Back to sign in")}</Link>
        </div>
      ) : (
        <form method="post" onSubmit={submit} className="space-y-4">
          <div>
            <label className="label" htmlFor="email">{tx("Email")}</label>
            <input className="field" id="email" name="email" type="email" autoComplete="email" required />
          </div>
          {error && <ErrorNote message={error} />}
          <button className="btn btn-primary w-full" disabled={busy}>{busy ? tx("Sending…") : tx("Send reset link")}</button>
        </form>
      )}
      <p><Link className="link" href="/login">{tx("Back to sign in")}</Link></p>
    </main>
  );
}
