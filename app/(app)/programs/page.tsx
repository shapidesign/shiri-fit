"use client";

import { Check, ChevronLeft, Clock } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ExerciseSheet } from "@/components/exercise-sheet";
import { StartButton } from "@/components/start-button";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { Sheet } from "@/components/ui/sheet";
import { exerciseById, nameOf, type ExerciseInfo } from "@/lib/exercises";
import { findProgram, moveLabel, PROGRAMS } from "@/lib/programs";
import { setProgram, useStore } from "@/lib/store";

export default function ProgramsPage() {
  return <Suspense><Programs /></Suspense>;
}

function Programs() {
  const { programId } = useStore();
  const [open, setOpen] = useState<string | null>(useSearchParams().get("open"));
  const [detail, setDetail] = useState<ExerciseInfo | null>(null);
  const program = findProgram(open);

  return (
    <main>
      <PageHeader title="תוכניות" eyebrow="אימוני חדר כושר מוכנים" />
      <p className="mb-4 text-sm text-muted">בוחרים תוכנית ומתחילים. כל תרגיל עם טווח חזרות: כשכל הסטים מגיעים לראש הטווח, מעלים משקל.</p>
      <ul className="space-y-3">
        {PROGRAMS.map((p) => (
          <li key={p.id}>
            <button type="button" onClick={() => setOpen(p.id)} className="flex w-full items-center gap-4 rounded-[24px] bg-surface p-4 text-start transition-transform active:scale-[0.98]">
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-accent text-accent-ink" aria-hidden>
                <span className="text-center leading-none"><span className="block text-2xl font-black">{p.perWeek}</span><span className="block text-[10px] font-bold">בשבוע</span></span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2"><span className="text-xl font-black leading-tight">{p.name}</span><span className="rounded-full bg-on-strong/10 px-2 py-0.5 text-[11px] font-semibold text-muted">{p.level}</span>{programId === p.id && <span className="flex items-center gap-1 rounded-full bg-success/20 px-2 py-0.5 text-[11px] font-bold text-success"><Check className="h-3 w-3" aria-hidden />שלי</span>}</span>
                <span className="mt-1 line-clamp-2 block text-sm text-muted">{p.blurb}</span>
              </span>
              <ChevronLeft className="h-5 w-5 shrink-0 text-muted" aria-hidden />
            </button>
          </li>
        ))}
      </ul>

      <Sheet open={!!program} onClose={() => setOpen(null)} title={program?.name ?? ""}>
        {program && (
          <div className="space-y-4">
            <p className="text-sm text-muted">{program.blurb}</p>
            {programId !== program.id && <Button variant="secondary" className="w-full" onClick={() => setProgram(program.id)}>להפוך לתוכנית שלי</Button>}
            <ol className="space-y-3">
              {program.days.map((d, i) => (
                <li key={d.id} className="rounded-[20px] bg-surface p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div><p className="text-xs font-bold text-muted">אימון {i + 1}</p><h3 className="text-lg font-black leading-tight">{d.name}</h3><p className="text-sm text-muted">{d.focus}</p></div>
                    <span className="flex shrink-0 items-center gap-1 rounded-full bg-surface-2 px-2.5 py-1 text-xs font-semibold"><Clock className="h-3.5 w-3.5" aria-hidden />{d.minutes} דק׳</span>
                  </div>
                  <ul className="my-3 divide-y divide-border/60 text-sm">
                    {d.main.map((m) => (
                      <li key={m.id}>
                        <button type="button" onClick={() => setDetail(exerciseById(m.id) ?? null)} className="flex w-full items-center justify-between gap-3 py-2.5 text-start">
                          <span className="min-w-0 truncate underline decoration-border underline-offset-4">{nameOf(m.id)}</span>
                          <span className="shrink-0 font-bold tabular-nums" dir="ltr">{moveLabel(m)}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  <StartButton programId={program.id} dayId={d.id} className="w-full" />
                </li>
              ))}
            </ol>
          </div>
        )}
      </Sheet>
      <ExerciseSheet exercise={detail} onClose={() => setDetail(null)} />
    </main>
  );
}
