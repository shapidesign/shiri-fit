import type { Move } from "./programs.ts";
import { exerciseById } from "./exercises.ts";

export type SetLog = { reps: number; kg: number; done: boolean };
export type Entry = { id: string; sets: SetLog[] };
/** A finished workout. Only completed sets are kept. */
export type Log = { id: string; date: string; programId: string; dayId: string; title: string; minutes: number; entries: Entry[] };

/** Most recent logged sets of an exercise (newest log first). */
export function lastSets(logs: Log[], exId: string): SetLog[] | null {
  for (const l of logs) {
    const e = l.entries.find((x) => x.id === exId);
    if (e?.sets.length) return e.sets;
  }
  return null;
}

const topKg = (sets: SetLog[]) => Math.max(0, ...sets.map((s) => s.kg));
const round = (n: number) => Math.round(n * 2) / 2;

/** Next load for a move. Double progression: every planned set at the top of the range → add weight; otherwise repeat. */
export function suggestKg(prev: SetLog[] | null, move: Move): { kg: number; note: string } | null {
  if (!prev || !move.reps) return null;
  const kg = topKg(prev);
  if (!kg) return null;
  const top = move.reps[1];
  const hitAll = prev.length >= move.sets && prev.every((s) => s.reps >= top);
  if (!hitAll) return { kg, note: "אותו משקל, עד שכל הסטים מגיעים לראש הטווח" };
  const dumbbell = /dumbbell|kettlebell/i.test(exerciseById(move.id)?.equip ?? "");
  const step = dumbbell ? (kg < 10 ? 1 : 2) : 2.5;
  return { kg: round(kg + step), note: `השלמת הכל בפעם הקודמת · +${step} ק״ג` };
}

/** Starting sets for one move: weight from the suggestion (or last time), reps at the top of the range. */
export function startSets(logs: Log[], move: Move, weighted: boolean): SetLog[] {
  const prev = lastSets(logs, move.id);
  const tip = suggestKg(prev, move);
  const kg = weighted ? tip?.kg ?? (prev ? topKg(prev) : 0) : 0;
  const reps = move.reps ? (prev?.[0]?.reps && prev[0].reps < move.reps[1] ? Math.max(move.reps[0], prev[0].reps) : move.reps[1]) : move.sec ?? 30;
  return Array.from({ length: move.sets }, () => ({ reps, kg, done: false }));
}

export const volume = (entries: Entry[]) => entries.reduce((n, e) => n + e.sets.reduce((m, s) => m + s.kg * s.reps, 0), 0);
export const setCount = (entries: Entry[]) => entries.reduce((n, e) => n + e.sets.length, 0);

/** Day keys (yyyy-MM-dd, local) of the current Sunday-to-Saturday week. */
export function weekStart(d = new Date()) {
  const s = new Date(d.getFullYear(), d.getMonth(), d.getDate() - d.getDay());
  return s;
}
export const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const inWeek = (logs: Log[], d = new Date()) => {
  const from = weekStart(d).getTime();
  return logs.filter((l) => new Date(l.date).getTime() >= from);
};

/** Consecutive weeks (ending this one or last) with at least `goal` workouts. */
export function weekStreak(logs: Log[], goal: number, now = new Date()) {
  let streak = 0;
  const cur = weekStart(now);
  for (let i = 0; i < 100; i++) {
    const from = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() - 7 * i);
    const to = new Date(from.getFullYear(), from.getMonth(), from.getDate() + 7);
    const n = logs.filter((l) => { const t = new Date(l.date).getTime(); return t >= from.getTime() && t < to.getTime(); }).length;
    if (n >= goal) streak++;
    else if (i > 0) break; // the current week may still be in progress
  }
  return streak;
}

/** The next day of a program: the one after the last logged day, or the first. */
export function nextDayId(logs: Log[], programId: string, dayIds: string[]) {
  const last = logs.find((l) => l.programId === programId);
  const i = last ? dayIds.indexOf(last.dayId) : -1;
  return dayIds[(i + 1) % dayIds.length];
}

/** Best set (heaviest, then most reps) of an exercise across all logs. */
export function bestSet(logs: Log[], exId: string): SetLog | null {
  let best: SetLog | null = null;
  for (const l of logs) for (const e of l.entries) if (e.id === exId) for (const s of e.sets) {
    if (!best || s.kg > best.kg || (s.kg === best.kg && s.reps > best.reps)) best = s;
  }
  return best;
}
