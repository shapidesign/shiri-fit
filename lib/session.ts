import { findDay } from "./programs.ts";
import { startSets, type Log } from "./progress.ts";
import { usesWeight } from "./exercises.ts";
import type { Draft } from "./store";

/** A fresh workout for one program day, with last time's numbers filled in. */
export function newDraft(logs: Log[], programId: string, dayId: string, now = Date.now()): Draft | null {
  const f = findDay(programId, dayId);
  if (!f) return null;
  return {
    programId, dayId, title: f.day.name, startedAt: now, warmedUp: false,
    rows: f.day.main.map((move) => ({ move, sets: startSets(logs, move, usesWeight(move.id)) })),
  };
}

/** Finished log from a draft: only completed sets, only exercises with at least one. */
export function draftToLog(d: Draft, now = Date.now()): Log {
  return {
    id: `${now}`,
    date: new Date(now).toISOString(),
    programId: d.programId, dayId: d.dayId, title: d.title,
    minutes: Math.max(1, Math.round((now - d.startedAt) / 60000)),
    entries: d.rows.map((r) => ({ id: r.move.id, sets: r.sets.filter((s) => s.done).map((s) => ({ ...s })) })).filter((e) => e.sets.length),
  };
}

/** Exercises where a completed set beat the old best weight. First time is not a record. */
export function newRecords(logs: Log[], log: Log): string[] {
  const out: string[] = [];
  for (const e of log.entries) {
    let before = 0;
    let seen = false;
    for (const l of logs) for (const x of l.entries) if (x.id === e.id) { seen = true; for (const s of x.sets) before = Math.max(before, s.kg); }
    const top = Math.max(0, ...e.sets.map((s) => s.kg));
    if (seen && top > before) out.push(e.id);
  }
  return out;
}
