import type { Metadata } from "next";
import { RevisionView } from "@/components/revision-view";

export const metadata: Metadata = { title: "Revision" };

export default async function RevisionPage({ searchParams }: { searchParams: Promise<{ item?: string | string[] }> }) {
  const { item } = await searchParams;
  return <RevisionView itemId={typeof item === "string" ? item : undefined} />;
}
