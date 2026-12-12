import { EXERCISE_DATA } from "./exercise-data.ts";

export type ExerciseInfo = {
  id: string;
  en: string;
  /** Hebrew name. */
  he: string;
  /** Main muscle: chest, back, shoulders, biceps, triceps, quads, hamstrings, glutes, calves, abs, ... */
  muscle: string;
  also: string[];
  equip: string;
  steps: string[];
  /** Two frames (start / end) of the movement, paths under free-exercise-db. */
  img: string[];
};

const IMG_BASE = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/";
export const imgUrl = (path: string) => IMG_BASE + path;

export const EXERCISES: ExerciseInfo[] = EXERCISE_DATA;
const BY_ID = new Map(EXERCISES.map((e) => [e.id, e]));
export const exerciseById = (id: string) => BY_ID.get(id);
/** Name for a possibly unknown id (an old log whose exercise was removed). */
export const nameOf = (id: string) => BY_ID.get(id)?.he ?? id.replaceAll("_", " ");

export const MUSCLES: { id: string; label: string }[] = [
  { id: "chest", label: "חזה" },
  { id: "back", label: "גב" },
  { id: "shoulders", label: "כתפיים" },
  { id: "biceps", label: "דו-ראשי" },
  { id: "triceps", label: "תלת-ראשי" },
  { id: "quads", label: "ארבע-ראשי" },
  { id: "hamstrings", label: "ירך אחורית" },
  { id: "glutes", label: "ישבן" },
  { id: "calves", label: "תאומים" },
  { id: "abs", label: "בטן" },
];
const MUSCLE_EXTRA: Record<string, string> = {
  "lower back": "גב תחתון", traps: "טרפז", forearms: "אמות", abductors: "מרחיקי ירך", adductors: "מקרבי ירך", neck: "צוואר", obliques: "אלכסוני בטן",
};
export const muscleLabel = (m: string) => MUSCLES.find((x) => x.id === m)?.label ?? MUSCLE_EXTRA[m] ?? m;

export const EQUIP: { id: string; label: string }[] = [
  { id: "machine", label: "מכונה" },
  { id: "cables", label: "כבלים" },
  { id: "dumbbells", label: "משקולות יד" },
  { id: "barbell", label: "מוט" },
  { id: "bodyweight", label: "משקל גוף" },
];
export const equipLabel = (e: string) => EQUIP.find((x) => x.id === e)?.label ?? (e === "kettlebells" ? "קטלבל" : "אחר");
/** Bodyweight moves log reps only; everything else also logs kg. */
export const usesWeight = (id: string) => exerciseById(id)?.equip !== "bodyweight" && !/^(Plank|Crunches|Dead_Bug|Side_Bridge)$/.test(id);
