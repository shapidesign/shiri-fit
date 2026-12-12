"use client";

import { ExerciseImg } from "@/components/exercise-img";
import { Sheet } from "@/components/ui/sheet";
import { equipLabel, muscleLabel, usesWeight, type ExerciseInfo } from "@/lib/exercises";
import { bestSet } from "@/lib/progress";
import { useStore } from "@/lib/store";

/** How to do it: demo frames, steps, muscles, and your best set. */
export function ExerciseSheet({ exercise, onClose }: { exercise: ExerciseInfo | null; onClose: () => void }) {
  const { logs } = useStore();
  const best = exercise ? bestSet(logs, exercise.id) : null;
  return (
    <Sheet open={!!exercise} onClose={onClose} title={exercise?.he ?? ""}>
      {exercise && (
        <div className="space-y-4">
          <ExerciseImg img={exercise.img} className="aspect-[4/3] w-full rounded-2xl" />
          <p className="text-sm text-muted">{[exercise.muscle, ...exercise.also].map(muscleLabel).join(" · ")} · {equipLabel(exercise.equip)}</p>
          {best && <p className="rounded-2xl bg-accent-soft px-4 py-3 text-sm font-semibold">השיא שלך: {usesWeight(exercise.id) ? `${best.kg} ק״ג × ` : ""}{best.reps}</p>}
          <ol className="space-y-3">
            {exercise.steps.map((s, i) => (
              <li key={i} className="flex gap-3">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-surface-2 text-sm font-bold tabular-nums">{i + 1}</span>
                <span className="pt-0.5">{s}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </Sheet>
  );
}
