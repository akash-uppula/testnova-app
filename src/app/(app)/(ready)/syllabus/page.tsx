import type { Metadata } from "next";
import { Suspense } from "react";
import { SyllabusView } from "@/components/syllabus-view";
import { Loading } from "@/components/ui";

export const metadata: Metadata = { title: "Syllabus" };

export default function SyllabusPage() {
  return (
    <Suspense fallback={<Loading label="Loading syllabus" />}>
      <SyllabusView />
    </Suspense>
  );
}
