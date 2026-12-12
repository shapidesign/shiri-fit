"use client";

import { format } from "date-fns";
import { he } from "date-fns/locale";
import { Download, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { NumberStep } from "@/components/ui/number-step";
import { PageHeader } from "@/components/ui/page-header";
import { Sheet } from "@/components/ui/sheet";
import { nameOf, usesWeight } from "@/lib/exercises";
import { setCount, volume, weekStreak } from "@/lib/progress";
import { deleteLog, exportData, importData, resetData, setWeekGoal, useStore } from "@/lib/store";

export default function HistoryPage() {
  const { logs, weekGoal, ready } = useStore();
  const [msg, setMsg] = useState<string | null>(null);
  const [wipe, setWipe] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  if (!ready) return <div className="h-64 animate-pulse rounded-[24px] bg-surface" aria-busy />;

  const totalVol = logs.reduce((n, l) => n + volume(l.entries), 0);
  const minutes = logs.reduce((n, l) => n + l.minutes, 0);

  function download() {
    const url = URL.createObjectURL(new Blob([exportData()], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `shiri-fit-${format(new Date(), "yyyy-MM-dd")}.json` });
    a.click();
    URL.revokeObjectURL(url);
    setMsg("הגיבוי ירד למכשיר");
  }
  async function restore(f: File | undefined) {
    if (!f) return;
    setMsg(importData(await f.text()) ? "הגיבוי נטען" : "הקובץ הזה לא נראה כמו גיבוי של Shiri Fit");
    if (file.current) file.current.value = "";
  }

  return (
    <main className="space-y-4">
      <PageHeader title="היסטוריה" eyebrow="האימונים שעשית" />

      <div className="grid grid-cols-3 gap-2 text-center">
        {[[logs.length, "אימונים"], [Math.round(totalVol / 1000 * 10) / 10, "טון הרמות"], [Math.round(minutes / 60 * 10) / 10, "שעות"]].map(([n, l]) => (
          <Card key={l} className="p-4"><p className="text-3xl font-black tabular-nums">{n}</p><p className="text-xs text-muted">{l}</p></Card>
        ))}
      </div>

      <Card className="flex items-center justify-between gap-4">
        <div><p className="font-bold">יעד שבועי</p><p className="text-sm text-muted">{weekStreak(logs, weekGoal)} שבועות ברצף</p></div>
        <div className="w-40"><NumberStep label="אימונים בשבוע" value={weekGoal} onChange={setWeekGoal} min={1} max={7} /></div>
      </Card>

      {logs.length === 0 ? (
        <p className="rounded-[24px] bg-surface p-6 text-center text-muted">עוד אין אימונים. אחרי האימון הראשון הוא יופיע כאן.</p>
      ) : (
        <ul className="space-y-2">
          {logs.map((l) => (
            <li key={l.id}>
              <details className="group rounded-2xl border border-border bg-surface-2">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3">
                  <span className="min-w-0"><span className="block truncate font-semibold">{l.title}</span><span className="block text-xs text-muted">{format(new Date(l.date), "EEEE d.M.yy · HH:mm", { locale: he })}</span></span>
                  <span className="shrink-0 text-sm font-semibold tabular-nums">{l.minutes} דק׳ · {setCount(l.entries)} סטים</span>
                </summary>
                <div className="space-y-3 border-t border-border px-4 py-3">
                  {l.entries.map((e) => (
                    <div key={e.id}>
                      <p className="text-sm font-semibold">{nameOf(e.id)}</p>
                      <p className="text-sm text-muted tabular-nums" dir="ltr">{e.sets.map((s) => (usesWeight(e.id) ? `${s.kg}×${s.reps}` : `${s.reps}`)).join("  ·  ")}</p>
                    </div>
                  ))}
                  <button type="button" onClick={() => { if (confirm("למחוק את האימון הזה מההיסטוריה?")) deleteLog(l.id); }} className="flex items-center gap-1.5 text-sm font-semibold text-danger"><Trash2 className="h-4 w-4" aria-hidden />מחיקה</button>
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}

      <section className="space-y-3 rounded-[24px] bg-surface p-5">
        <h2 className="text-xl font-bold">גיבוי</h2>
        <p className="text-sm text-muted">הכל נשמר רק בטלפון הזה, בלי חשבון. כדי לא לאבד אימונים (למשל כשמחליפים מכשיר), שומרים גיבוי מדי פעם.</p>
        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" onClick={download}><Download className="h-4 w-4" aria-hidden />שמירת גיבוי</Button>
          <Button variant="secondary" className="flex-1" onClick={() => file.current?.click()}><Upload className="h-4 w-4" aria-hidden />טעינת גיבוי</Button>
          <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => void restore(e.target.files?.[0])} />
        </div>
        {msg && <p role="status" className="text-sm font-semibold">{msg}</p>}
        <button type="button" onClick={() => setWipe(true)} className="text-sm font-semibold text-danger underline">למחוק את כל הנתונים</button>
      </section>

      <Sheet open={wipe} onClose={() => setWipe(false)} title="למחוק הכל?">
        <div className="space-y-2">
          <p className="mb-3 text-sm text-muted">כל האימונים וההיסטוריה יימחקו מהמכשיר הזה. אי אפשר לשחזר, אלא מגיבוי.</p>
          <Button size="lg" variant="danger" className="w-full" onClick={() => { resetData(); setWipe(false); }}>כן, למחוק הכל</Button>
          <Button size="lg" variant="secondary" className="w-full" onClick={() => setWipe(false)}>ביטול</Button>
        </div>
      </Sheet>
    </main>
  );
}
