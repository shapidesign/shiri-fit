// Run: node --experimental-strip-types lib/progress.test.ts
import assert from "node:assert/strict";
import { PROGRAMS, dayMoveIds, findDay, libraryIds, moveLabel } from "./programs.ts";
import { EXERCISE_DATA } from "./exercise-data.ts";
import { bestSet, nextDayId, startSets, suggestKg, weekStreak, type Log } from "./progress.ts";
import { draftToLog, newDraft, newRecords } from "./session.ts";

// Every move points at a built-in exercise with Hebrew steps and two frames.
const ids = new Set(EXERCISE_DATA.map((e) => e.id));
for (const id of libraryIds()) assert.ok(ids.has(id), `no data for ${id}`);
for (const e of EXERCISE_DATA) assert.ok(e.he && e.steps.length >= 1 && e.img.length >= 1, e.id);
for (const p of PROGRAMS) for (const d of p.days) {
  assert.ok(d.main.length >= 4 && d.main.length <= 7, `${d.id} lift count`);
  assert.equal(new Set(d.main.map((m) => m.id)).size, d.main.length, `${d.id} repeats a lift`);
  for (const m of d.main) assert.ok(m.reps ? m.reps[0] < m.reps[1] : m.sec, `${d.id}/${m.id} range`);
}
assert.equal(new Set(PROGRAMS.flatMap((p) => p.days.map((d) => `${p.id}/${d.id}`))).size, PROGRAMS.flatMap((p) => p.days).length);
assert.equal(dayMoveIds().every((i) => ids.has(i)), true);
assert.equal(moveLabel({ id: "x", sets: 3, reps: [8, 12], rest: 60 }), "3 × 8–12");
assert.equal(moveLabel({ id: "x", sets: 3, sec: 30, rest: 60 }), "3 × 30 שנ׳");

const move = { id: "Leg_Press", sets: 3, reps: [8, 12] as [number, number], rest: 90 };
const set = (kg: number, reps: number) => ({ kg, reps, done: true });
// First time: no weight to suggest; reps start at the top of the range.
assert.equal(suggestKg(null, move), null);
assert.deepEqual(startSets([], move, true).map((s) => [s.kg, s.reps]), [[0, 12], [0, 12], [0, 12]]);
// All sets at the top: add 2.5 kg (machine). One short: repeat the weight.
assert.equal(suggestKg([set(60, 12), set(60, 12), set(60, 12)], move)?.kg, 62.5);
assert.equal(suggestKg([set(60, 12), set(60, 12), set(60, 10)], move)?.kg, 60);
assert.equal(suggestKg([set(60, 12), set(60, 12)], move)?.kg, 60, "fewer sets than planned does not progress");
// Dumbbells: 2 kg from 10 kg, 1 kg below.
const db = { id: "Dumbbell_Bench_Press", sets: 2, reps: [8, 10] as [number, number], rest: 90 };
assert.equal(suggestKg([set(12, 10), set(12, 10)], db)?.kg, 14);
assert.equal(suggestKg([set(8, 10), set(8, 10)], db)?.kg, 9);

const log = (id: string, daysAgo: number, programId = "full-body", dayId = "full-a", sets = [set(60, 10)]): Log => ({
  id, date: new Date(Date.now() - daysAgo * 864e5).toISOString(), programId, dayId, title: "t", minutes: 40, entries: [{ id: "Leg_Press", sets }],
});
const logs = [log("b", 1), log("a", 3, "full-body", "full-b", [set(70, 8)])];
assert.equal(nextDayId(logs, "full-body", ["full-a", "full-b", "full-c"]), "full-b");
assert.equal(nextDayId([], "full-body", ["full-a", "full-b"]), "full-a");
assert.equal(nextDayId([log("x", 1, "full-body", "full-c")], "full-body", ["full-a", "full-b", "full-c"]), "full-a");
assert.equal(bestSet(logs, "Leg_Press")?.kg, 70);
assert.equal(weekStreak([], 3), 0);

// Draft → log keeps only done sets; records need a previous session.
const f = findDay("full-body", "full-a")!;
const d = newDraft([], "full-body", "full-a", 1000)!;
assert.equal(d.rows.length, f.day.main.length);
d.rows[0].sets[0].done = true; d.rows[0].sets[0].kg = 80; d.rows[0].sets[0].reps = 10;
const done = draftToLog(d, 1000 + 40 * 60000);
assert.equal(done.entries.length, 1);
assert.equal(done.entries[0].sets.length, 1);
assert.equal(done.minutes, 40);
assert.deepEqual(newRecords([], done), [], "first time is not a record");
assert.deepEqual(newRecords([log("p", 2, "full-body", "full-a", [set(70, 10)])], { ...done, entries: [{ id: "Leg_Press", sets: [set(80, 10)] }] }), ["Leg_Press"]);
console.log("progress ok");
