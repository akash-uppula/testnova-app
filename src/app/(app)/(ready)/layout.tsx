import { redirect } from "next/navigation";
import { getUser } from "@/server/auth";
import { db } from "@/server/db";

/** These screens need a saved exam. */
export default async function ReadyLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  if (!user) redirect("/login");
  if (!(await db.settings.count({ where: { userId: user.id } }))) redirect("/onboarding");
  return children;
}
