"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { api } from "@/lib/api-client";
import { useText } from "./language";
import { useAction } from "./use-api";

export function AppNav({ name, showLinks }: { name: string; showLinks: boolean }) {
  const pathname = usePathname();
  const tx = useText();
  const { busy, error, run } = useAction();
  const links = [
    { href: "/today", label: tx("Today") },
    { href: "/syllabus", label: tx("Syllabus") },
    { href: "/tests", label: tx("Tests") },
    { href: "/revision", label: tx("Revision") },
    { href: "/compare", label: tx("Compare") },
    { href: "/settings", label: tx("Settings") },
  ];

  async function signOut() {
    if (await run(() => api.logout())) window.location.assign("/login");
  }

  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2">
        <Link href="/today" className="py-2 text-lg font-semibold text-brand">TestNova</Link>
        {showLinks && (
          <nav aria-label={tx("Main")} className="order-last flex w-full flex-wrap gap-1">
            {links.map((l) => {
              const active = pathname.startsWith(l.href);
              return (
                <Link
                  key={l.href} href={l.href} aria-current={active ? "page" : undefined}
                  className={`flex min-h-11 items-center rounded-lg px-3 ${active ? "bg-tint font-medium text-brand-deep" : "text-muted hover:text-ink"}`}
                >
                  {l.label}
                </Link>
              );
            })}
          </nav>
        )}
        <div className="ml-auto flex items-center gap-3">
          <span className="hidden text-muted sm:inline">{name}</span>
          <button type="button" onClick={signOut} disabled={busy} className="min-h-11 px-1 link">{tx("Sign out")}</button>
        </div>
        {error && <p role="alert" className="w-full text-danger">{error}</p>}
      </div>
    </header>
  );
}
