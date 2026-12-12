import type { Exercise, Phase, TemplateExercise } from "./types";

/**
 * Ready-made gym programs. Simple on purpose: 5–6 basic lifts per day, 2–3 sets, one clear rep range.
 * Exercises are free-exercise-db `source_id`s, so a program never depends on a row id that changes per database.
 * The weight suggestion (lib/progression.ts) does the "add weight when the top of the range is easy" part.
 */
export type Move = { id: string; sets: number; reps?: number; sec?: number };
export type ProgramDay = { id: string; name: string; focus: string; minutes: number; warmup: Move[]; main: Move[]; cooldown: Move[] };
export type Program = { id: string; name: string; blurb: string; level: "מתחילים" | "ממשיכים"; perWeek: number; days: ProgramDay[] };

const WALK: Move = { id: "Walking_Treadmill", sets: 1, sec: 300 };
const WARM_LOWER: Move[] = [WALK, { id: "Worlds_Greatest_Stretch", sets: 1, sec: 45 }];
const WARM_UPPER: Move[] = [WALK, { id: "Dynamic_Chest_Stretch", sets: 1, sec: 45 }];
const COOL_LOWER: Move[] = [{ id: "Standing_Hamstring_and_Calf_Stretch", sets: 1, sec: 30 }, { id: "Standing_Elevated_Quad_Stretch", sets: 1, sec: 30 }];
const COOL_UPPER: Move[] = [{ id: "Chest_And_Front_Of_Shoulder_Stretch", sets: 1, sec: 30 }, { id: "Triceps_Stretch", sets: 1, sec: 30 }];

const m = (id: string, sets: number, reps: number): Move => ({ id, sets, reps });
const hold = (id: string, sets: number, sec: number): Move => ({ id, sets, sec });

const fullA: ProgramDay = {
  id: "full-a", name: "כל הגוף א׳ · מכונות", focus: "רגליים, חזה, גב, כתפיים", minutes: 45, warmup: WARM_LOWER, cooldown: COOL_LOWER,
  main: [m("Leg_Press", 3, 12), m("Machine_Bench_Press", 3, 10), m("Full_Range-Of-Motion_Lat_Pulldown", 3, 10), m("Machine_Shoulder_Military_Press", 2, 12), m("Seated_Leg_Curl", 3, 12), hold("Plank", 3, 30)],
};
const fullB: ProgramDay = {
  id: "full-b", name: "כל הגוף ב׳ · משקולות", focus: "רגליים, חזה, גב, בטן", minutes: 45, warmup: WARM_LOWER, cooldown: COOL_LOWER,
  main: [m("Dumbbell_Squat", 3, 10), m("Romanian_Deadlift", 3, 10), m("Dumbbell_Bench_Press", 3, 10), m("Seated_Cable_Rows", 3, 10), m("Side_Lateral_Raise", 2, 12), m("Cable_Crunch", 3, 12)],
};
const fullC: ProgramDay = {
  id: "full-c", name: "כל הגוף ג׳ · ישבן וגב", focus: "ישבן, חזה, גב, ידיים", minutes: 45, warmup: WARM_LOWER, cooldown: COOL_LOWER,
  main: [m("Barbell_Hip_Thrust", 3, 10), m("Dumbbell_Lunges", 3, 10), m("Incline_Dumbbell_Press", 3, 10), m("One-Arm_Dumbbell_Row", 3, 10), m("Triceps_Pushdown", 2, 12), m("Dumbbell_Bicep_Curl", 2, 12)],
};

const upperA: ProgramDay = {
  id: "upper-a", name: "עליון א׳", focus: "חזה, גב, כתפיים, ידיים", minutes: 50, warmup: WARM_UPPER, cooldown: COOL_UPPER,
  main: [m("Dumbbell_Bench_Press", 3, 8), m("Seated_Cable_Rows", 3, 10), m("Dumbbell_Shoulder_Press", 3, 10), m("Wide-Grip_Lat_Pulldown", 3, 10), m("Triceps_Pushdown", 2, 12), m("Dumbbell_Bicep_Curl", 2, 12)],
};
const upperB: ProgramDay = {
  id: "upper-b", name: "עליון ב׳", focus: "חזה עליון, גב, כתפיים, ידיים", minutes: 50, warmup: WARM_UPPER, cooldown: COOL_UPPER,
  main: [m("Incline_Dumbbell_Press", 3, 10), m("One-Arm_Dumbbell_Row", 3, 10), m("Side_Lateral_Raise", 3, 12), m("Face_Pull", 3, 15), m("Hammer_Curls", 2, 12), m("Triceps_Overhead_Extension_with_Rope", 2, 12)],
};
const lowerA: ProgramDay = {
  id: "lower-a", name: "תחתון א׳", focus: "רגליים, ירך אחורית, תאומים", minutes: 50, warmup: WARM_LOWER, cooldown: COOL_LOWER,
  main: [m("Leg_Press", 3, 10), m("Romanian_Deadlift", 3, 10), m("Leg_Extensions", 3, 12), m("Seated_Leg_Curl", 3, 12), m("Standing_Calf_Raises", 3, 15), m("Cable_Crunch", 3, 12)],
};
const lowerB: ProgramDay = {
  id: "lower-b", name: "תחתון ב׳", focus: "ישבן, רגליים, ירכיים", minutes: 50, warmup: WARM_LOWER, cooldown: COOL_LOWER,
  main: [m("Barbell_Hip_Thrust", 3, 10), m("Split_Squat_with_Dumbbells", 3, 10), m("Hack_Squat", 3, 10), m("Lying_Leg_Curls", 3, 12), m("Thigh_Abductor", 3, 15), m("Seated_Calf_Raise", 3, 15)],
};

const push: ProgramDay = {
  id: "push", name: "דחיפה", focus: "חזה, כתפיים, תלת-ראשי", minutes: 45, warmup: WARM_UPPER, cooldown: COOL_UPPER,
  main: [m("Dumbbell_Bench_Press", 3, 8), m("Dumbbell_Shoulder_Press", 3, 10), m("Incline_Dumbbell_Press", 3, 10), m("Side_Lateral_Raise", 3, 12), m("Triceps_Pushdown", 3, 12), m("Triceps_Overhead_Extension_with_Rope", 2, 12)],
};
const pull: ProgramDay = {
  id: "pull", name: "משיכה", focus: "גב, כתף אחורית, דו-ראשי", minutes: 45, warmup: WARM_UPPER, cooldown: COOL_UPPER,
  main: [m("Wide-Grip_Lat_Pulldown", 3, 10), m("Seated_Cable_Rows", 3, 10), m("One-Arm_Dumbbell_Row", 3, 10), m("Face_Pull", 3, 15), m("Dumbbell_Bicep_Curl", 3, 12), m("Hammer_Curls", 2, 12)],
};
const legs: ProgramDay = { ...lowerA, id: "legs", name: "רגליים", focus: "רגליים, ירך אחורית, תאומים", minutes: 50 };

const gluteA: ProgramDay = {
  id: "glute-a", name: "ישבן א׳ · כוח", focus: "ישבן, ירך אחורית", minutes: 50, warmup: WARM_LOWER, cooldown: COOL_LOWER,
  main: [m("Barbell_Hip_Thrust", 4, 8), m("Romanian_Deadlift", 3, 10), m("Leg_Press", 3, 12), m("Split_Squat_with_Dumbbells", 3, 10), m("Thigh_Abductor", 3, 15), hold("Plank", 3, 30)],
};
const gluteB: ProgramDay = {
  id: "glute-b", name: "ישבן ב׳ · נפח", focus: "ישבן, ירכיים, תאומים", minutes: 45, warmup: WARM_LOWER, cooldown: COOL_LOWER,
  main: [m("Hack_Squat", 3, 12), m("Barbell_Hip_Thrust", 3, 12), m("Lying_Leg_Curls", 3, 12), m("Glute_Kickback", 3, 15), m("Single_Leg_Glute_Bridge", 3, 12), m("Seated_Calf_Raise", 3, 15)],
};

export const PROGRAMS: Program[] = [
  { id: "full-body", name: "כל הגוף", blurb: "שלושה אימונים בשבוע, כל הגוף בכל פעם. הדרך הכי פשוטה להתחיל ולהתמיד.", level: "מתחילים", perWeek: 3, days: [fullA, fullB, fullC] },
  { id: "upper-lower", name: "עליון / תחתון", blurb: "ארבעה אימונים בשבוע: עליון, תחתון, ושוב. יותר נפח לכל שריר.", level: "ממשיכים", perWeek: 4, days: [upperA, lowerA, upperB, lowerB] },
  { id: "ppl", name: "דחיפה / משיכה / רגליים", blurb: "שלושה אימונים בשבוע, כל אחד מתמקד באזור אחד. אפשר לחזור עליהם פעמיים ל-6 ימים.", level: "ממשיכים", perWeek: 3, days: [push, pull, legs] },
  { id: "glutes", name: "ישבן ורגליים", blurb: "שני אימונים בשבוע (או שלושה). דחיקת אגן, סקוואט וחיזוק הירך.", level: "מתחילים", perWeek: 2, days: [gluteA, gluteB] },
];

export const programDay = (programId: string, dayId: string) => {
  const p = PROGRAMS.find((x) => x.id === programId);
  const d = p?.days.find((x) => x.id === dayId);
  return p && d ? { program: p, day: d } : null;
};

const phases = (d: ProgramDay): [Phase, Move[]][] => [["warmup", d.warmup], ["main", d.main], ["cooldown", d.cooldown]];

/** Every exercise id (source_id) a program, or all programs, needs. */
export const sourceIds = (days: ProgramDay[] = PROGRAMS.flatMap((p) => p.days)) => [...new Set(days.flatMap((d) => phases(d).flatMap(([, ms]) => ms.map((x) => x.id))))];

type Built = {
  name: string; vibe: "strength"; intensity: "moderate"; muscle_groups: string[]; est_minutes: number;
  template_exercises: (TemplateExercise & { exercise: Exercise | null })[];
};

/** An unsaved template for one program day. Moves missing from `byId` are dropped, so one bad id can't block a workout. */
export function buildDay(day: ProgramDay, byId: Map<string, Exercise>): Built {
  const rows: Built["template_exercises"] = [];
  for (const [phase, moves] of phases(day)) {
    for (const mv of moves) {
      const e = byId.get(mv.id);
      if (!e) continue;
      rows.push({
        id: `prog-${rows.length}`, template_id: "", exercise_id: e.id, exercise: e, custom_name: null, position: rows.length, notes: null, weight_kg: null,
        phase, sets: mv.sets, reps: mv.reps ?? null, duration_sec: mv.reps ? null : mv.sec ?? 40,
      });
    }
  }
  const muscles = [...new Set(rows.filter((r) => r.phase === "main").flatMap((r) => r.exercise?.muscles.slice(0, 1) ?? []))];
  return { name: day.name, vibe: "strength", intensity: "moderate", muscle_groups: muscles, est_minutes: day.minutes, template_exercises: rows };
}

/** Other everyday basics worth showing first, beyond what the programs use. */
const EXTRA_STAPLES = [
  "Barbell_Squat", "Barbell_Deadlift", "Barbell_Bench_Press_-_Medium_Grip", "Bent_Over_Barbell_Row", "Barbell_Shoulder_Press", "Barbell_Curl",
  "Bodyweight_Squat", "Pushups", "Pullups", "Chin-Up", "Crunches", "Dips_-_Triceps_Version", "Dumbbell_Flyes", "Cable_Crossover", "Butterfly",
  "Close-Grip_Front_Lat_Pulldown", "Goblet_Squat", "Stiff-Legged_Dumbbell_Deadlift", "Dumbbell_Step_Ups", "Reverse_Machine_Flyes", "Hyperextensions_Back_Extensions",
  "Barbell_Glute_Bridge", "Thigh_Adductor", "Standing_Biceps_Cable_Curl", "Seated_Dumbbell_Press", "Leverage_Chest_Press", "Smith_Machine_Squat", "Side_Bridge",
];

/** source_ids flagged `featured` in the database (programs' main lifts plus everyday basics; warm-ups and stretches are not). */
export const featuredIds = () => [...new Set([...sourceIds().filter((i) => !/Treadmill|Stretch/.test(i)), ...EXTRA_STAPLES])];

/** "3 × 10", "3 × 30 שנ׳" */
export const moveLabel = (mv: Move) => `${mv.sets} × ${mv.reps ?? `${mv.sec} שנ׳`}`;
