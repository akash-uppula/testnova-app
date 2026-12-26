import { redirect } from "next/navigation";
import { AppNav } from "@/components/app-nav";
import { LanguageProvider } from "@/components/language";
import { VerifyBanner } from "@/components/verify-banner";
import { tr } from "@/lib/i18n";
import type { Language } from "@/lib/types";
import { getUser } from "@/server/auth";
import { db } from "@/server/db";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  if (!user) redirect("/login");
  const settings = await db.settings.findUnique({ where: { userId: user.id }, select: { language: true } });
  const language = (settings?.language as Language) ?? undefined;
  const page = (
    <div lang={language}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-10 focus:bg-surface focus:p-3">
        {tr(language, "Skip to content")}
      </a>
      <AppNav name={user.name} showLinks={!!settings} />
      {!user.emailVerifiedAt && <VerifyBanner email={user.email} />}
      <main id="main" className="mx-auto max-w-4xl px-4 py-8">{children}</main>
    </div>
  );
  // Before onboarding there is no saved language, so the one picked at sign-in stays.
  return language ? <LanguageProvider language={language}>{page}</LanguageProvider> : page;
}
