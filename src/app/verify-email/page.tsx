"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api-client";
import { ErrorNote, Loading } from "@/components/ui";
import { useText } from "@/components/language";

function VerifyInner() {
  const tx = useText();
  const token = useSearchParams().get("token") ?? "";
  const [status, setStatus] = useState<"loading" | "ok" | "error">(token ? "loading" : "error");
  const [message, setMessage] = useState(token ? "" : "Verification link is missing.");

  useEffect(() => {
    if (!token) return;
    api.verifyEmail({ token }).then(
      () => setStatus("ok"),
      (e) => {
        setStatus("error");
        setMessage(e instanceof ApiError ? e.message : "Could not verify email.");
      },
    );
  }, [token]);

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 px-4 py-10">
      <div>
        <p className="mb-6 text-xl font-semibold text-brand">TestNova</p>
        <h1>{tx("Email verification")}</h1>
      </div>
      {status === "loading" && <Loading label={tx("Verifying email")} />}
      {status === "ok" && (
        <div className="card space-y-3" role="status">
          <p>{tx("Your email address is verified.")}</p>
          <Link className="btn btn-primary" href="/today">{tx("Continue to Today")}</Link>
        </div>
      )}
      {status === "error" && <ErrorNote message={tx(message)} />}
    </main>
  );
}

export default function VerifyEmailPage() {
  return <Suspense fallback={<Loading label="Loading" />}><VerifyInner /></Suspense>;
}
