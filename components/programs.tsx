"use client";

import { format } from "date-fns";
import { CalendarPlus, ChevronLeft, Clock, Play } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ReminderPrompt } from "@/components/reminder-prompt";
import { useProfile } from "@/components/profile-provider";
import { Button } from "@/components/ui/button";
import { DateField, Field } from "@/components/ui/field";
import { Sheet } from "@/components/ui/sheet";
import { replaceDraft } from "@/lib/active-session";
import { syncCalendar } from "@/lib/calendar-client";
import { celebrate } from "@/lib/celebrate";
import { db, programTemplate, saveGeneratedTemplate, userId } from "@/lib/db";
import { g } from "@/lib/labels";
import { moveLabel, PROGRAMS, sourceIds, type Move, type Program, type ProgramDay } from "@/lib/programs";
import type { Exercise } from "@/lib/types";

type Names = Map<string, Pick<Exercise, "name" | "name_he">>;

/** Ready-made gym programs: pick one, start a day now or put it in the calendar. */
export function Programs() {
  const [open, setOpen] = useState<Program | null>(null);
  const [names, setNames] = useState<Names>(new Map());

  // One query for every name, so opening a program is instant.
  useEffect(() => {
    let alive = true;
    db().from("exercises").select("source_id, name, name_he").eq("source", "free-exercise-db").in("source_id", sourceIds())
      .then(({ data }) => { if (alive && data) setNames(new Map(data.map((e) => [e.source_id as string, e]))); });
    return () => { alive = false; };
  }, []);

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted">אימונים פשוטים לחדר כושר: כמה תרגילי בסיס, טווח חזרות ברור, וההצעה למשקל עולה איתך.</p>
      <ul className="space-y-3">
        {PROGRAMS.map((p) => (
          <li key={p.id}>
            <button type="button" onClick={() => setOpen(p)} className="group flex w-full items-center gap-4 rounded-[24px] bg-surface p-4 text-start transition-transform active:scale-[0.98]">
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-accent text-accent-ink" aria-hidden>
                <span className="text-center leading-none"><span className="block text-2xl font-black">{p.perWeek}</span><span className="block text-[10px] font-bold">בשבוע</span></span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2"><span className="text-xl font-black leading-tight">{p.name}</span><span className="rounded-full bg-on-strong/10 px-2 py-0.5 text-[11px] font-semibold text-muted">{p.level}</span></span>
                <span className="mt-1 line-clamp-2 block text-sm text-muted">{p.blurb}</span>
              </span>
              <ChevronLeft className="h-5 w-5 shrink-0 text-muted" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <ProgramSheet program={open} names={names} onClose={() => setOpen(null)} />
    </div>
  );
}

function ProgramSheet({ program, names, onClose }: { program: Program | null; names: Names; onClose: () => void }) {
  const [remind, setRemind] = useState(false);
  return (
    <>
      <Sheet open={!!program} onClose={onClose} title={program?.name ?? ""}>
        {program && (
          <div className="space-y-4">
            <p className="text-sm text-muted">{program.blurb}</p>
            <ol className="space-y-3">
              {program.days.map((d, i) => <DayCard key={d.id} day={d} index={i} names={names} onScheduled={() => { onClose(); void celebrate("האימון שובץ").then(() => setRemind(true)); }} />)}
            </ol>
          </div>
        )}
      </Sheet>
      <ReminderPrompt open={remind} onClose={() => setRemind(false)} />
    </>
  );
}

const nameOf = (names: Names, mv: Move) => { const e = names.get(mv.id); return e ? e.name_he ?? e.name : "…"; };

function DayCard({ day, index, names, onScheduled }: { day: ProgramDay; index: number; names: Names; onScheduled: () => void }) {
  const router = useRouter();
  const { profile } = useProfile();
  const [later, setLater] = useState(false);
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [time, setTime] = useState("08:00");
  const [busy, setBusy] = useState<"start" | "plan" | null>(null);
  const [failed, setFailed] = useState(false);

  async function go(mode: "start" | "plan") {
    setBusy(mode);
    setFailed(false);
    try {
      const t = await programTemplate(profile, day);
      const templateId = await saveGeneratedTemplate(t);
      if (mode === "start") {
        const href = `/session?template=${templateId}`;
        await replaceDraft(profile.id, { templateId, scheduledId: null, title: t.name, href, sets: {} });
        router.push(href);
        return;
      }
      const { data, error } = await db().from("scheduled_workouts").insert({
        user_id: await userId(), date, time, title: t.name, vibe: t.vibe, intensity: t.intensity, duration_min: day.minutes, source: "app", template_id: templateId,
      }).select("id").single();
      if (error || !data) throw error;
      if (profile.calendar_sync) void syncCalendar("scheduled", data.id);
      onScheduled();
    } catch {
      setFailed(true);
      setBusy(null);
    }
  }

  return (
    <li className="rounded-[20px] bg-surface p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-muted">אימון {index + 1}</p>
          <h3 className="text-lg font-black leading-tight">{day.name}</h3>
          <p className="text-sm text-muted">{day.focus}</p>
        </div>
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-surface-2 px-2.5 py-1 text-xs font-semibold"><Clock className="h-3.5 w-3.5" aria-hidden />{day.minutes} דק׳</span>
      </div>
      <ul className="my-3 divide-y divide-border/60 text-sm">
        {day.main.map((mv) => (
          <li key={mv.id} className="flex items-center justify-between gap-3 py-2">
            <span className="min-w-0 truncate">{nameOf(names, mv)}</span>
            <span className="shrink-0 font-bold tabular-nums" dir="ltr">{moveLabel(mv)}</span>
          </li>
        ))}
      </ul>
      {later && (
        <div className="ask mb-3 grid grid-cols-2 gap-3">
          <DateField label="תאריך" name={`date-${day.id}`} value={date} onChange={setDate} />
          <Field label="שעה" name={`time-${day.id}`} type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </div>
      )}
      {failed && <p role="alert" className="mb-2 text-sm text-danger">{g(profile.gender, "לא הצלחנו להכין את האימון. נסי שוב.", "לא הצלחנו להכין את האימון. נסה שוב.")}</p>}
      <div className="flex gap-2">
        {later ? (
          <>
            <Button className="flex-1" loading={busy === "plan"} disabled={busy !== null} onClick={() => void go("plan")}><CalendarPlus className="h-4 w-4" aria-hidden /> שיבוץ</Button>
            <Button variant="secondary" disabled={busy !== null} onClick={() => setLater(false)}>ביטול</Button>
          </>
        ) : (
          <>
            <Button className="flex-1" loading={busy === "start"} disabled={busy !== null} onClick={() => void go("start")}><Play className="h-4 w-4" aria-hidden /> להתחיל</Button>
            <Button variant="secondary" disabled={busy !== null} onClick={() => setLater(true)}><CalendarPlus className="h-4 w-4" aria-hidden /> לשבץ</Button>
          </>
        )}
      </div>
    </li>
  );
}
