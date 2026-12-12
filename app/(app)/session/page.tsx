"use client";

import { ArrowLeftRight, Check, Flame, Trophy } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ExerciseImg } from "@/components/exercise-img";
import { ExerciseSheet } from "@/components/exercise-sheet";
import { RestTimer } from "@/components/rest-timer";
import { Button } from "@/components/ui/button";
import { NumberStep } from "@/components/ui/number-step";
import { PageHeader } from "@/components/ui/page-header";
import { Sheet } from "@/components/ui/sheet";
import { celebrate } from "@/lib/celebrate";
import { EXERCISES, exerciseById, muscleLabel, nameOf, usesWeight, type ExerciseInfo } from "@/lib/exercises";
import { moveLabel } from "@/lib/programs";
import { lastSets, setCount, startSets, suggestKg, volume, type Log, type SetLog } from "@/lib/progress";
import { draftToLog, newRecords } from "@/lib/session";
import { addLog, setDraft, useStore, type Draft } from "@/lib/store";

type Summary = { log: Log; records: string[] };

export default function SessionPage() {
  const { draft, logs, ready } = useStore();
  const router = useRouter();
  const [rest, setRest] = useState<{ endsAt: number | null; total: number }>({ endsAt: null, total: 0 });
  const onRest = useCallback((endsAt: number | null, total: number) => setRest({ endsAt, total }), []);
  const [swapRow, setSwapRow] = useState<number | null>(null);
  const [detail, setDetail] = useState<ExerciseInfo | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [summary, setSummary] = useState<Summary | null>(null);

  // No open workout (opened the link directly, or it was discarded): back to the start.
  useEffect(() => { if (ready && !draft && !summary) router.replace("/"); }, [ready, draft, summary, router]);

  if (!ready || (!draft && !summary)) return <div className="h-80 animate-pulse rounded-[24px] bg-surface" aria-busy />;

  const d = draft;
  const done = d ? d.rows.reduce((n, r) => n + r.sets.filter((s) => s.done).length, 0) : 0;
  const total = d ? d.rows.reduce((n, r) => n + r.sets.length, 0) : 0;

  const save = (next: Draft) => setDraft(next);
  /** Change one set. A new weight carries to the sets after it that aren't done yet. */
  const patchSet = (ri: number, si: number, patch: Partial<SetLog>) => d && save({
    ...d,
    rows: d.rows.map((r, i) => (i !== ri ? r : { ...r, sets: r.sets.map((s, j) => (j === si ? { ...s, ...patch } : "kg" in patch && j > si && !s.done ? { ...s, kg: patch.kg! } : s)) })),
  });
  const toggle = (ri: number, si: number) => {
    if (!d) return;
    const on = !d.rows[ri].sets[si].done;
    patchSet(ri, si, { done: on });
    if (on && done + 1 < total) setRest({ endsAt: Date.now() + d.rows[ri].move.rest * 1000, total: d.rows[ri].move.rest });
  };
  function swap(ri: number, e: ExerciseInfo) {
    if (!d) return;
    const move = { ...d.rows[ri].move, id: e.id };
    save({ ...d, rows: d.rows.map((r, i) => (i === ri ? { move, sets: startSets(logs, move, usesWeight(e.id)) } : r)) });
    setSwapRow(null);
  }
  function finish() {
    if (!d) return;
    const log = draftToLog(d);
    const records = newRecords(logs, log);
    setRest({ endsAt: null, total: 0 });
    setSummary({ log, records });
    addLog(log);
    void celebrate("אימון הושלם");
  }

  const swapping = d && swapRow !== null ? d.rows[swapRow] : null;
  const swapCur = swapping ? exerciseById(swapping.move.id) : null;
  const options = swapCur && d ? EXERCISES.filter((e) => e.muscle === swapCur.muscle && e.id !== swapCur.id && !d.rows.some((r) => r.move.id === e.id)) : [];

  return (
    <main>
      {d && (
        <>
          <PageHeader title={d.title} eyebrow={`${done}/${total} סטים`} onBack={() => setLeaving(true)} />
          <div className="mb-4 h-2 overflow-hidden rounded-full bg-surface" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-label="התקדמות באימון">
            <div className="h-full rounded-full bg-accent transition-[width] duration-300" style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
          </div>

          <button type="button" aria-pressed={d.warmedUp} onClick={() => save({ ...d, warmedUp: !d.warmedUp })} className={`mb-3 flex w-full items-center gap-3 rounded-[24px] p-4 text-start transition-colors ${d.warmedUp ? "bg-success/15" : "bg-surface"}`}>
            <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border ${d.warmedUp ? "border-success bg-success text-accent-ink" : "border-border bg-surface-2 text-muted"}`}><Flame className="h-4 w-4" aria-hidden /></span>
            <span><span className="block font-bold">חימום · 5 דקות</span><span className="block text-xs text-muted">הליכון או אופניים בקצב קל, ובתרגיל הראשון סט קל לפני הסטים האמיתיים.</span></span>
          </button>

          <ul className="space-y-3">
            {d.rows.map((r, ri) => {
              const ex = exerciseById(r.move.id);
              const weighted = usesWeight(r.move.id);
              const timed = !r.move.reps;
              const prev = lastSets(logs, r.move.id);
              const tip = suggestKg(prev, r.move);
              const allDone = r.sets.every((s) => s.done);
              return (
                <li key={`${ri}-${r.move.id}`} className={`rounded-[24px] p-4 transition-colors ${allDone ? "bg-success/15" : "bg-surface"}`}>
                  <div className="flex items-center gap-3">
                    <button type="button" onClick={() => ex && setDetail(ex)} aria-label={`איך עושים: ${nameOf(r.move.id)}`} className="shrink-0">
                      <ExerciseImg img={ex?.img ?? []} className="h-16 w-16 rounded-xl" />
                    </button>
                    <button type="button" onClick={() => ex && setDetail(ex)} className="min-w-0 flex-1 text-start">
                      <span className="block truncate text-lg font-bold">{nameOf(r.move.id)}</span>
                      <span className="block text-xs text-muted"><bdi dir="ltr">{moveLabel(r.move)}</bdi> · מנוחה {r.move.rest} שנ׳{ex ? ` · ${muscleLabel(ex.muscle)}` : ""}</span>
                      {prev && weighted && <span className="mt-0.5 block text-xs text-muted">בפעם הקודמת: <span className="font-semibold text-ink" dir="ltr">{Math.max(...prev.map((s) => s.kg))} ק״ג × {prev.map((s) => s.reps).join(", ")}</span></span>}
                      {tip && <span className="mt-0.5 block text-xs font-semibold">{tip.kg} ק״ג היום · <span className="font-normal text-muted">{tip.note}</span></span>}
                    </button>
                    {!timed && (
                      <button type="button" onClick={() => setSwapRow(ri)} aria-label={`החלפת ${nameOf(r.move.id)}`} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-surface-2 active:scale-95"><ArrowLeftRight className="h-4 w-4" aria-hidden /></button>
                    )}
                  </div>
                  <ul className="mt-3 space-y-2">
                    {r.sets.map((s, si) => (
                      <li key={si} className="flex items-end gap-2">
                        <span className="grid h-11 w-6 shrink-0 place-items-center font-bold tabular-nums text-muted">{si + 1}</span>
                        {weighted && <div className="min-w-0 flex-1"><NumberStep label="ק״ג" value={s.kg} step={2.5} max={500} decimal onChange={(kg) => patchSet(ri, si, { kg })} /></div>}
                        <div className="min-w-0 flex-1"><NumberStep label={timed ? "שניות" : "חזרות"} value={s.reps} step={timed ? 5 : 1} max={timed ? 600 : 100} onChange={(reps) => patchSet(ri, si, { reps })} /></div>
                        <button type="button" aria-pressed={s.done} aria-label={s.done ? `ביטול סט ${si + 1}` : `סט ${si + 1} בוצע`} onClick={() => toggle(ri, si)} className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border transition-colors active:scale-95 ${s.done ? "border-success bg-success text-accent-ink" : "border-border bg-surface-2 text-muted"}`}>
                          <Check className="h-5 w-5" aria-hidden />
                        </button>
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>

          <RestTimer endsAt={rest.endsAt} total={rest.total} onChange={onRest} />

          <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-bg shadow-[0_-8px_24px_-12px_rgb(0_0_0/0.55)]">
            <div className="mx-auto max-w-lg px-4 pt-3 safe-bottom">
              <Button size="lg" className="w-full" disabled={done === 0} onClick={finish}>{done === 0 ? "סיום אימון · סמנו סט ראשון" : `סיום אימון · ${done} סטים`}</Button>
            </div>
          </div>

          <Sheet open={leaving} onClose={() => setLeaving(false)} title="לצאת מהאימון?">
            <div className="space-y-2">
              <p className="mb-3 text-sm text-muted">האימון נשמר במכשיר, אפשר לחזור אליו מדף הבית.</p>
              <Button size="lg" className="w-full" onClick={() => setLeaving(false)}>להמשיך להתאמן</Button>
              <Button size="lg" variant="secondary" className="w-full" onClick={() => router.push("/")}>לצאת ולהמשיך אחר כך</Button>
              <Button size="lg" variant="danger" className="w-full" onClick={() => { setDraft(null); router.replace("/"); }}>לוותר על האימון</Button>
            </div>
          </Sheet>

          <Sheet open={!!swapping} onClose={() => setSwapRow(null)} title={swapCur ? `במקום ${swapCur.he}` : "החלפת תרגיל"}>
            {options.length === 0 ? <p className="py-6 text-center text-muted">אין תרגיל חלופי לאותו שריר.</p> : (
              <ul className="space-y-2">
                <li><p className="text-sm text-muted">אותו שריר, ציוד אחר. נפח המשקל יתחיל מאפס.</p></li>
                {options.map((e) => (
                  <li key={e.id}>
                    <button type="button" onClick={() => swapRow !== null && swap(swapRow, e)} className="flex w-full items-center gap-3 rounded-2xl bg-surface p-2 pe-4 text-start active:bg-surface-2">
                      <ExerciseImg img={e.img.slice(0, 1)} className="h-12 w-12 shrink-0 rounded-xl" />
                      <span className="min-w-0 flex-1 truncate font-semibold">{e.he}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Sheet>
        </>
      )}

      <Sheet open={!!summary} onClose={() => router.replace("/")} title="כל הכבוד!">
        {summary && (
          <div className="space-y-4">
            <p className="text-lg font-bold">{summary.log.title}</p>
            <div className="grid grid-cols-3 gap-2 text-center">
              {[[summary.log.minutes, "דקות"], [setCount(summary.log.entries), "סטים"], [Math.round(volume(summary.log.entries)), "ק״ג הרמות"]].map(([n, l]) => (
                <div key={l} className="rounded-2xl bg-surface p-3"><p className="text-2xl font-black tabular-nums">{n}</p><p className="text-xs text-muted">{l}</p></div>
              ))}
            </div>
            {summary.records.length > 0 && (
              <div className="rounded-2xl bg-accent-soft p-4">
                <p className="mb-2 flex items-center gap-2 font-bold"><Trophy className="h-4 w-4" aria-hidden />שיאים חדשים</p>
                <ul className="space-y-1 text-sm">{summary.records.map((id) => <li key={id}>{nameOf(id)}</li>)}</ul>
              </div>
            )}
            <Button size="lg" className="w-full" onClick={() => router.replace("/")}>לדף הבית</Button>
          </div>
        )}
      </Sheet>
      <ExerciseSheet exercise={detail} onClose={() => setDetail(null)} />
    </main>
  );
}
