import type { Metadata } from "next";
import { DiagnosticView } from "@/components/diagnostic-view";
import { safeReturnPath } from "@/lib/return-path";

export const metadata: Metadata = { title: "Starting quiz" };

export default async function DiagnosticPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string | string[] }>;
}) {
  const { id } = await params;
  return <DiagnosticView testId={id} from={safeReturnPath((await searchParams).from, "/today")} />;
}
