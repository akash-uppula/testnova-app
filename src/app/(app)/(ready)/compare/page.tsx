import { Suspense } from "react";
import type { Metadata } from "next";
import { CompareView } from "@/components/compare-view";
import { Loading } from "@/components/ui";

export const metadata: Metadata = { title: "Compare exams" };

export default function ComparePage() {
  return (
    <Suspense fallback={<Loading label="Loading" />}>
      <CompareView />
    </Suspense>
  );
}
