"use client";

import { format } from "date-fns";
import { he } from "date-fns/locale";
import { ChevronLeft, Clock, Flame, Play } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { StartButton } from "@/components/start-button";
import { Card, Eyebrow } from "@/components/ui/card";
import { Chip, ChipRow } from "@/components/ui/chip";
import { Ring } from "@/components/ui/ring";
import { nameOf } from "@/lib/exercises";
import { findDay, findProgram, moveLabel, PROGRAMS } from "@/lib/programs";
import { inWeek, nextDayId, weekStreak } from "@/lib/progress";
import { useStore } from "@/lib/store";

export default function HomePage() {
  const { logs, draft, programId, weekGoal, ready } = useStore();
  const router = useRouter();
  const program = findProgram(programId);
  const [pick, setPick] = useState<string | null>(null);

  if (!ready) return <div className="space-y-4" aria-busy><div className="h-10 w-48 animate-pulse rounded-xl bg-surface" /><div className="h-56 animate-pulse rounded-[24px] bg-surface" /></div>;

  const done = inWeek(logs).length;
  const streak = weekStreak(logs, weekGoal);
  const dayId = pick ?? (program ? nextDayId(logs, program.id, program.days.map((d) => d.id)) : null);
  const today = program && dayId ? findDay(program.id, dayId)?.day : null;
  const open = draft ? findDay(draft.programId, draft.dayId) : null;
  const doneSets = draft?.rows.reduce((n, r) => n + r.sets.filter((s) => s.done).length, 0) ?? 0;
  const totalSets = draft?.rows.reduce((n, r) => n + r.sets.length, 0) ?? 0;

  return (
    <main className="space-y-4">
      <header>
        <p className="text-sm text-muted">{format(new Date(), "EEEE, d בMMMM", { locale: he })}</p>
        <h1 className="text-4xl font-black leading-tight">מתאמנים היום?</h1>
      </header>

      {draft && open && (
        <Card tone="accent" className="space-y-3">
          <p className="text-sm font-semibold">אימון פתוח · {doneSets}/{totalSets} סטים</p>
          <h2 className="text-2xl font-black leading-tight">{draft.title}</h2>
          <div className="flex gap-2">
            <Link href="/session" className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-accent font-semibold text-accent-ink active:scale-[0.97]"><Play className="h-4 w-4" aria-hidden /> להמשיך</Link>
          </div>
        </Card>
      )}

      {program && today ? (
        <Card tone="strong" className="space-y-4">
          <div>
            <Eyebrow>{program.name} · האימון הבא</Eyebrow>
            <h2 className="mt-3 text-3xl font-black leading-tight">{today.name}</h2>
            <p className="mt-1 flex items-center gap-1.5 text-sm opacity-80"><Clock className="h-4 w-4" aria-hidden />{today.minutes} דק׳ · {today.main.length} תרגילים</p>
          </div>
          <ul className="divide-y divide-on-strong/10 text-sm">
            {today.main.slice(0, 4).map((m) => (
              <li key={m.id} className="flex justify-between gap-3 py-2"><span className="truncate">{nameOf(m.id)}</span><span className="shrink-0 font-bold tabular-nums" dir="ltr">{moveLabel(m)}</span></li>
            ))}
            {today.main.length > 4 && <li className="py-2 opacity-70">ועוד {today.main.length - 4}</li>}
          </ul>
          {program.days.length > 1 && (
            <ChipRow>
              {program.days.map((d) => <Chip key={d.id} selected={d.id === dayId} onClick={() => setPick(d.id)}>{d.name}</Chip>)}
            </ChipRow>
          )}
          <StartButton programId={program.id} dayId={today.id} size="lg" className="w-full" label="להתחיל אימון" />
        </Card>
      ) : (
        <Card tone="strong" className="space-y-4">
          <div>
            <Eyebrow>בוחרים תוכנית</Eyebrow>
            <h2 className="mt-3 text-3xl font-black leading-tight">אימוני חדר כושר פשוטים.</h2>
            <p className="mt-1 text-sm opacity-80">כמה תרגילי בסיס, טווח חזרות ברור, והמשקל עולה איתך. מתחילים באחת התוכניות.</p>
          </div>
          <ul className="space-y-2">
            {PROGRAMS.slice(0, 3).map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => router.push(`/programs?open=${p.id}`)} className="flex w-full items-center gap-3 rounded-2xl bg-on-strong/10 px-4 py-3 text-start active:scale-[0.98]">
                  <span className="min-w-0 flex-1"><span className="block font-bold">{p.name}</span><span className="block text-xs opacity-70">{p.perWeek} אימונים בשבוע · {p.level}</span></span>
                  <ChevronLeft className="h-5 w-5 opacity-60" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
          <Link href="/programs" className="inline-flex h-12 w-full items-center justify-center rounded-2xl bg-accent font-semibold text-accent-ink active:scale-[0.97]">כל התוכניות</Link>
        </Card>
      )}

      <Card className="flex items-center gap-5">
        <Ring value={done / weekGoal} size={104} stroke={11} color="var(--ring-1)" label="אימונים השבוע">
          <span className="text-2xl font-black tabular-nums">{done}<span className="text-base text-muted">/{weekGoal}</span></span>
        </Ring>
        <div className="flex-1 space-y-1">
          <p className="text-lg font-bold">השבוע</p>
          <p className="text-sm text-muted">{done >= weekGoal ? "היעד השבועי הושלם. כל הכבוד." : `עוד ${weekGoal - done} אימונים ליעד`}</p>
          {streak > 0 && <p className="flex items-center gap-1.5 text-sm font-semibold"><Flame className="h-4 w-4 text-warn" aria-hidden />{streak} שבועות ברצף</p>}
        </div>
      </Card>

      {logs.length > 0 && (
        <section>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-xl font-bold">לאחרונה</h2>
            <Link href="/history" className="text-sm font-semibold text-muted underline">הכול</Link>
          </div>
          <ul className="space-y-2">
            {logs.slice(0, 3).map((l) => (
              <li key={l.id} className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface-2 px-4 py-3">
                <div className="min-w-0"><p className="truncate font-semibold">{l.title}</p><p className="text-xs text-muted">{format(new Date(l.date), "EEEE d.M · HH:mm", { locale: he })}</p></div>
                <p className="shrink-0 text-sm font-semibold tabular-nums">{l.minutes} דק׳</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
