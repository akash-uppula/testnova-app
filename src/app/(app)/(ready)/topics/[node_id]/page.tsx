import type { Metadata } from "next";
import { TopicView } from "@/components/topic-view";
import { safeReturnPath } from "@/lib/return-path";

export const metadata: Metadata = { title: "Topic" };

export default async function TopicPage({ params, searchParams }: {
  params: Promise<{ node_id: string }>;
  searchParams: Promise<{ from?: string | string[] }>;
}) {
  const { node_id } = await params;
  return <TopicView nodeId={decodeURIComponent(node_id)} from={safeReturnPath((await searchParams).from, "/syllabus")} />;
}
