"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { PageHeader, Segmented } from "@/components/ui/page-header";
import { ExerciseLibrary } from "@/components/exercise-library";
import { ExerciseSheet } from "@/components/exercise-sheet";
import { Programs } from "@/components/programs";
import type { Exercise } from "@/lib/types";

type Tab = "programs" | "library";

export default function WorkoutsPage() {
  return (
    <Suspense>
      <Workouts />
    </Suspense>
  );
}

function Workouts() {
  const [tab, setTab] = useState<Tab>(useSearchParams().get("tab") === "library" ? "library" : "programs");
  const [detail, setDetail] = useState<Exercise | null>(null);
  return (
    <main>
      <PageHeader title="אימונים" eyebrow={tab === "programs" ? "תוכניות מוכנות לחדר כושר" : "ספריית התרגילים"} />
      <Segmented value={tab} onChange={setTab} options={[{ id: "programs", label: "תוכניות" }, { id: "library", label: "תרגילים" }]} />
      {tab === "programs" ? <Programs /> : <ExerciseLibrary onSelect={setDetail} />}
      <ExerciseSheet exercise={detail} onClose={() => setDetail(null)} onRename={setDetail} />
    </main>
  );
}
