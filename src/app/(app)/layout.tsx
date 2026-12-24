import { redirect } from "next/navigation";
import { AppNav } from "@/components/app-nav";
import { getUser } from "@/server/auth";
import { db } from "@/server/db";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  if (!user) redirect("/login");
  const onboarded = (await db.settings.count({ where: { userId: user.id } })) > 0;
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-10 focus:bg-surface focus:p-3">
        Skip to content
      </a>
      <AppNav name={user.name} showLinks={onboarded} />
      <main id="main" className="mx-auto max-w-4xl px-4 py-8">{children}</main>
    </>
  );
}
