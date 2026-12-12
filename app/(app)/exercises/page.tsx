"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { ExerciseImg } from "@/components/exercise-img";
import { ExerciseSheet } from "@/components/exercise-sheet";
import { Chip } from "@/components/ui/chip";
import { PageHeader } from "@/components/ui/page-header";
import { EQUIP, EXERCISES, equipLabel, MUSCLES, muscleLabel, type ExerciseInfo } from "@/lib/exercises";

export default function ExercisesPage() {
  const [q, setQ] = useState("");
  const [muscle, setMuscle] = useState<string | null>(null);
  const [equip, setEquip] = useState<string | null>(null);
  const [detail, setDetail] = useState<ExerciseInfo | null>(null);

  const items = useMemo(() => {
    const t = q.trim().toLowerCase();
    return EXERCISES.filter((e) => (!muscle || e.muscle === muscle) && (!equip || e.equip === equip) && (!t || e.he.includes(t) || e.en.toLowerCase().includes(t)))
      .sort((a, b) => a.he.localeCompare(b.he, "he"));
  }, [q, muscle, equip]);

  return (
    <main className="space-y-3">
      <PageHeader title="תרגילים" eyebrow={`${EXERCISES.length} תרגילי בסיס עם הסבר`} />
      <label className="flex h-12 items-center gap-2 rounded-2xl border border-border bg-surface-2 px-4 focus-within:border-ink">
        <Search className="h-5 w-5 text-muted" aria-hidden />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="חיפוש תרגיל" aria-label="חיפוש תרגיל" className="h-full w-full bg-transparent outline-none placeholder:text-muted" />
      </label>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-none" role="group" aria-label="שריר">
        {MUSCLES.map((m) => <Chip key={m.id} selected={muscle === m.id} onClick={() => setMuscle(muscle === m.id ? null : m.id)}>{m.label}</Chip>)}
      </div>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-none" role="group" aria-label="ציוד">
        {EQUIP.map((m) => <Chip key={m.id} selected={equip === m.id} onClick={() => setEquip(equip === m.id ? null : m.id)}>{m.label}</Chip>)}
      </div>
      {items.length === 0 ? (
        <p className="py-10 text-center text-muted">אין תרגילים שמתאימים לחיפוש.</p>
      ) : (
        <ul className="space-y-2">
          {items.map((e) => (
            <li key={e.id}>
              <button type="button" onClick={() => setDetail(e)} className="flex w-full items-center gap-3 rounded-2xl bg-surface p-2 pe-4 text-start transition-colors active:bg-surface-2">
                <ExerciseImg img={e.img.slice(0, 1)} className="h-14 w-14 shrink-0 rounded-xl" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{e.he}</span>
                  <span className="block truncate text-xs text-muted">{muscleLabel(e.muscle)} · {equipLabel(e.equip)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <ExerciseSheet exercise={detail} onClose={() => setDetail(null)} />
    </main>
  );
}
