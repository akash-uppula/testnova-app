import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { getUser } from "@/server/auth";

export const metadata: Metadata = { title: "Create account" };

export default async function SignupPage() {
  if (await getUser()) redirect("/today");
  return <AuthForm mode="signup" />;
}
