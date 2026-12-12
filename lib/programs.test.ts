// Run: node --experimental-strip-types lib/programs.test.ts
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildDay, featuredIds, moveLabel, PROGRAMS, programDay, sourceIds } from "./programs.ts";

// Every move points at a real free-exercise-db entry with a Hebrew name (needs /tmp copy or network; skipped offline).
const he = JSON.parse(readFileSync(new URL("../scripts/exercises-he.json", import.meta.url), "utf8")) as Record<string, { name_he: string; steps_he: string[] }>;
for (const id of sourceIds()) assert.ok(he[id]?.name_he && he[id].steps_he.length, `no Hebrew for ${id}`);

for (const p of PROGRAMS) {
  assert.ok(p.days.length >= 2, p.id);
  for (const d of p.days) {
    assert.ok(d.main.length >= 5 && d.main.length <= 7, `${d.id} should be 5-7 lifts`);
    assert.equal(new Set(d.main.map((x) => x.id)).size, d.main.length, `${d.id} repeats a lift`);
    for (const mv of d.main) assert.ok(mv.reps || mv.sec, `${d.id}/${mv.id} needs reps or seconds`);
  }
}
assert.equal(new Set(PROGRAMS.flatMap((p) => p.days.map((d) => `${p.id}/${d.id}`))).size, PROGRAMS.flatMap((p) => p.days).length);
assert.ok(programDay("full-body", "full-a"));
assert.equal(programDay("nope", "x"), null);
assert.equal(moveLabel({ id: "x", sets: 3, reps: 10 }), "3 × 10");
assert.equal(moveLabel({ id: "x", sets: 3, sec: 30 }), "3 × 30 שנ׳");
assert.ok(featuredIds().includes("Barbell_Squat") && !featuredIds().some((i) => /Treadmill|Stretch/.test(i)));

// A missing exercise is dropped; phases stay ordered warm-up, main, cool-down.
const day = PROGRAMS[0].days[0];
const fake = new Map(sourceIds([day]).map((id, i) => [id, { id: i + 1, muscles: ["quads"] } as never]));
fake.delete("Plank");
const t = buildDay(day, fake);
assert.equal(t.template_exercises.filter((r) => r.phase === "main").length, day.main.length - 1);
assert.deepEqual(t.template_exercises.map((r) => r.phase), [...t.template_exercises.map((r) => r.phase)].sort((a, b) => ["warmup", "main", "cooldown"].indexOf(a) - ["warmup", "main", "cooldown"].indexOf(b)));
console.log("programs ok");
