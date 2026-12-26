"use client";

import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api-client";
import { useText } from "./language";
import { useAction } from "./use-api";

export function VerifyBanner({ email }: { email: string }) {
  const tx = useText();
  const { busy, error, run } = useAction();
  const [sent, setSent] = useState<{ link?: string } | null>(null);
  return (
    <div className="bg-due-tint text-due">
      <div role="status" className="mx-auto flex max-w-4xl flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2">
        <p>{sent ? tx("We sent a new link to {email}.", { email }) : tx("Please confirm your email address, {email}.", { email })}</p>
        {sent?.link && <Link className="link" href={sent.link}>{tx("Open the local test link")}</Link>}
        {!sent && (
          <button
            type="button" className="link min-h-11" disabled={busy}
            onClick={() => run(async () => setSent({ link: (await api.resendVerification()).dev_verify_url }))}
          >
            {tx("Send the link again")}
          </button>
        )}
        {error && <p role="alert">{error}</p>}
      </div>
    </div>
  );
}
