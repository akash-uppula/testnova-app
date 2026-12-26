import type { Metadata } from "next";
import { TestView } from "@/components/test-view";
import { safeReturnPath } from "@/lib/return-path";

export const metadata: Metadata = { title: "Test" };

export default async function TestPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string | string[] }>;
}) {
  const { id } = await params;
  return <TestView testId={id} from={safeReturnPath((await searchParams).from, "/tests")} />;
}
