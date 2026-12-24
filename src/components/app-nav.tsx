"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { api } from "@/lib/api-client";
import { useAction } from "./use-api";

const LINKS = [
  { href: "/today", label: "Today" },
  { href: "/syllabus", label: "Syllabus" },
  { href: "/settings", label: "Settings" },
];

export function AppNav({ name, showLinks }: { name: string; showLinks: boolean }) {
  const pathname = usePathname();
  const { busy, error, run } = useAction();

  async function signOut() {
    if (await run(() => api.logout())) window.location.assign("/login");
  }

  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2">
        <Link href="/today" className="py-2 text-lg font-semibold text-brand">TestNova</Link>
        {showLinks && (
          <nav aria-label="Main" className="order-last flex w-full gap-1 sm:order-none sm:w-auto">
            {LINKS.map((l) => {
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
          <button type="button" onClick={signOut} disabled={busy} className="min-h-11 px-1 link">Sign out</button>
        </div>
        {error && <p role="alert" className="w-full text-danger">{error}</p>}
      </div>
    </header>
  );
}
