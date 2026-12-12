/**
 * Ready-made gym programs. Simple on purpose: 5–6 basic lifts per day, 2–4 sets, one clear rep range.
 * Double progression: when every set reaches the top of the range, add weight (see lib/progress.ts).
 * Exercise ids are free-exercise-db ids; lib/exercise-data.ts holds the Hebrew names, steps and images.
 */
export type Move = {
  id: string;
  sets: number;
  /** [min, max] reps. Missing for timed holds. */
  reps?: [number, number];
  /** Seconds for a timed hold. */
  sec?: number;
  /** Rest between sets, seconds. */
  rest: number;
};
export type ProgramDay = { id: string; name: string; focus: string; minutes: number; main: Move[] };
export type Program = { id: string; name: string; blurb: string; level: "מתחילים" | "ממשיכים"; perWeek: number; days: ProgramDay[] };

const lift = (id: string, sets: number, lo: number, hi: number, rest = 75): Move => ({ id, sets, reps: [lo, hi], rest });
const heavy = (id: string, sets: number, lo: number, hi: number): Move => lift(id, sets, lo, hi, 105);
const hold = (id: string, sets: number, sec: number): Move => ({ id, sets, sec, rest: 45 });

const fullA: ProgramDay = {
  id: "full-a", name: "כל הגוף א׳", focus: "מכונות · רגליים, חזה, גב, כתפיים", minutes: 45,
  main: [heavy("Leg_Press", 3, 10, 12), heavy("Machine_Bench_Press", 3, 8, 12), heavy("Full_Range-Of-Motion_Lat_Pulldown", 3, 8, 12), lift("Machine_Shoulder_Military_Press", 2, 10, 12), lift("Seated_Leg_Curl", 3, 10, 12), hold("Plank", 3, 30)],
};
const fullB: ProgramDay = {
  id: "full-b", name: "כל הגוף ב׳", focus: "משקולות וכבלים · רגליים, חזה, גב", minutes: 45,
  main: [heavy("Dumbbell_Squat", 3, 8, 12), heavy("Romanian_Deadlift", 3, 8, 12), heavy("Dumbbell_Bench_Press", 3, 8, 12), lift("Seated_Cable_Rows", 3, 10, 12), lift("Side_Lateral_Raise", 2, 12, 15), lift("Cable_Crunch", 3, 12, 15)],
};
const fullC: ProgramDay = {
  id: "full-c", name: "כל הגוף ג׳", focus: "ישבן, חזה, גב, ידיים", minutes: 45,
  main: [heavy("Barbell_Hip_Thrust", 3, 8, 12), heavy("Dumbbell_Lunges", 3, 8, 12), heavy("Incline_Dumbbell_Press", 3, 8, 12), lift("One-Arm_Dumbbell_Row", 3, 10, 12), lift("Triceps_Pushdown", 2, 10, 15), lift("Dumbbell_Bicep_Curl", 2, 10, 15)],
};

const upperA: ProgramDay = {
  id: "upper-a", name: "עליון א׳", focus: "חזה, גב, כתפיים, ידיים", minutes: 50,
  main: [heavy("Dumbbell_Bench_Press", 3, 6, 10), heavy("Seated_Cable_Rows", 3, 8, 12), heavy("Dumbbell_Shoulder_Press", 3, 8, 12), heavy("Wide-Grip_Lat_Pulldown", 3, 8, 12), lift("Triceps_Pushdown", 2, 10, 15), lift("Dumbbell_Bicep_Curl", 2, 10, 15)],
};
const upperB: ProgramDay = {
  id: "upper-b", name: "עליון ב׳", focus: "חזה עליון, גב, כתפיים, ידיים", minutes: 50,
  main: [heavy("Incline_Dumbbell_Press", 3, 8, 12), heavy("One-Arm_Dumbbell_Row", 3, 8, 12), lift("Side_Lateral_Raise", 3, 12, 15), lift("Face_Pull", 3, 12, 15), lift("Hammer_Curls", 2, 10, 15), lift("Triceps_Overhead_Extension_with_Rope", 2, 10, 15)],
};
const lowerA: ProgramDay = {
  id: "lower-a", name: "תחתון א׳", focus: "רגליים, ירך אחורית, תאומים", minutes: 50,
  main: [heavy("Leg_Press", 3, 8, 12), heavy("Romanian_Deadlift", 3, 8, 12), lift("Leg_Extensions", 3, 10, 15), lift("Seated_Leg_Curl", 3, 10, 15), lift("Standing_Calf_Raises", 3, 12, 15), lift("Cable_Crunch", 3, 12, 15)],
};
const lowerB: ProgramDay = {
  id: "lower-b", name: "תחתון ב׳", focus: "ישבן, רגליים, ירכיים", minutes: 50,
  main: [heavy("Barbell_Hip_Thrust", 3, 8, 12), heavy("Split_Squat_with_Dumbbells", 3, 8, 12), heavy("Hack_Squat", 3, 8, 12), lift("Lying_Leg_Curls", 3, 10, 15), lift("Thigh_Abductor", 3, 12, 15), lift("Seated_Calf_Raise", 3, 12, 15)],
};

const push: ProgramDay = {
  id: "push", name: "דחיפה", focus: "חזה, כתפיים, תלת-ראשי", minutes: 45,
  main: [heavy("Dumbbell_Bench_Press", 3, 6, 10), heavy("Dumbbell_Shoulder_Press", 3, 8, 12), heavy("Incline_Dumbbell_Press", 3, 8, 12), lift("Side_Lateral_Raise", 3, 12, 15), lift("Triceps_Pushdown", 3, 10, 15), lift("Triceps_Overhead_Extension_with_Rope", 2, 10, 15)],
};
const pull: ProgramDay = {
  id: "pull", name: "משיכה", focus: "גב, כתף אחורית, דו-ראשי", minutes: 45,
  main: [heavy("Wide-Grip_Lat_Pulldown", 3, 8, 12), heavy("Seated_Cable_Rows", 3, 8, 12), heavy("One-Arm_Dumbbell_Row", 3, 8, 12), lift("Face_Pull", 3, 12, 15), lift("Dumbbell_Bicep_Curl", 3, 10, 15), lift("Hammer_Curls", 2, 10, 15)],
};
const legs: ProgramDay = { ...lowerA, id: "legs", name: "רגליים" };

const gluteA: ProgramDay = {
  id: "glute-a", name: "ישבן א׳ · כוח", focus: "ישבן, ירך אחורית", minutes: 50,
  main: [heavy("Barbell_Hip_Thrust", 4, 6, 10), heavy("Romanian_Deadlift", 3, 8, 12), heavy("Leg_Press", 3, 10, 12), heavy("Split_Squat_with_Dumbbells", 3, 8, 12), lift("Thigh_Abductor", 3, 12, 15), hold("Plank", 3, 30)],
};
const gluteB: ProgramDay = {
  id: "glute-b", name: "ישבן ב׳ · נפח", focus: "ישבן, ירכיים, תאומים", minutes: 45,
  main: [heavy("Hack_Squat", 3, 10, 12), heavy("Barbell_Hip_Thrust", 3, 10, 15), lift("Lying_Leg_Curls", 3, 10, 15), lift("Glute_Kickback", 3, 12, 15), lift("Single_Leg_Glute_Bridge", 3, 10, 15), lift("Seated_Calf_Raise", 3, 12, 15)],
};

const express: ProgramDay = {
  id: "express", name: "אקספרס 30", focus: "ארבעה תרגילים לכל הגוף", minutes: 30,
  main: [heavy("Leg_Press", 3, 10, 12), heavy("Machine_Bench_Press", 3, 8, 12), heavy("Full_Range-Of-Motion_Lat_Pulldown", 3, 8, 12), hold("Plank", 2, 30)],
};

export const PROGRAMS: Program[] = [
  { id: "full-body", name: "כל הגוף", blurb: "שלושה אימונים בשבוע, כל הגוף בכל פעם. הדרך הכי פשוטה להתחיל ולהתמיד.", level: "מתחילים", perWeek: 3, days: [fullA, fullB, fullC] },
  { id: "express", name: "אקספרס 30 דקות", blurb: "ארבעה תרגילים, חצי שעה. בשביל ימים עמוסים, או כשרק מתחילים.", level: "מתחילים", perWeek: 3, days: [express] },
  { id: "glutes", name: "ישבן ורגליים", blurb: "שני אימונים בשבוע. דחיקת אגן, סקוואט וחיזוק הירך.", level: "מתחילים", perWeek: 2, days: [gluteA, gluteB] },
  { id: "upper-lower", name: "עליון / תחתון", blurb: "ארבעה אימונים בשבוע: עליון, תחתון, ושוב. יותר נפח לכל שריר.", level: "ממשיכים", perWeek: 4, days: [upperA, lowerA, upperB, lowerB] },
  { id: "ppl", name: "דחיפה / משיכה / רגליים", blurb: "שלושה אימונים בשבוע, כל אחד מתמקד באזור אחד.", level: "ממשיכים", perWeek: 3, days: [push, pull, legs] },
];

/** Everyday basics shown in the library beyond the program lifts. */
const EXTRAS = [
  "Barbell_Squat", "Barbell_Deadlift", "Barbell_Bench_Press_-_Medium_Grip", "Bent_Over_Barbell_Row", "Barbell_Shoulder_Press", "Barbell_Curl",
  "Bodyweight_Squat", "Pushups", "Pullups", "Chin-Up", "Crunches", "Dips_-_Triceps_Version", "Dumbbell_Flyes", "Cable_Crossover", "Butterfly",
  "Close-Grip_Front_Lat_Pulldown", "Goblet_Squat", "Stiff-Legged_Dumbbell_Deadlift", "Dumbbell_Step_Ups", "Reverse_Machine_Flyes", "Hyperextensions_Back_Extensions",
  "Barbell_Glute_Bridge", "Thigh_Adductor", "Standing_Biceps_Cable_Curl", "Seated_Dumbbell_Press", "Leverage_Chest_Press", "Smith_Machine_Squat", "Side_Bridge",
  "Dead_Bug", "Dumbbell_Shrug", "Leg_Extensions", "Preacher_Curl", "EZ-Bar_Skullcrusher",
];

export const dayMoveIds = (days: ProgramDay[] = PROGRAMS.flatMap((p) => p.days)) => [...new Set(days.flatMap((d) => d.main.map((m) => m.id)))];
export const libraryIds = () => [...new Set([...dayMoveIds(), ...EXTRAS])];

export const findProgram = (id: string | null | undefined) => PROGRAMS.find((p) => p.id === id);
export const findDay = (programId: string | null | undefined, dayId: string | null | undefined) => {
  const program = findProgram(programId);
  const day = program?.days.find((d) => d.id === dayId);
  return program && day ? { program, day } : null;
};

/** "3 × 8–12" or "3 × 30 שנ׳" */
export const moveLabel = (m: Move) => `${m.sets} × ${m.reps ? (m.reps[0] === m.reps[1] ? m.reps[0] : `${m.reps[0]}–${m.reps[1]}`) : `${m.sec} שנ׳`}`;
