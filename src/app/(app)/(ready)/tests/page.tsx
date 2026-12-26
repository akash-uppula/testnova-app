import type { Metadata } from "next";
import { TestsView } from "@/components/tests-view";

export const metadata: Metadata = { title: "Tests" };

export default function TestsPage() {
  return <TestsView />;
}
