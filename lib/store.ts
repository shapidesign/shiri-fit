"use client";

import { useSyncExternalStore } from "react";
import type { Move } from "./programs";
import type { Entry, Log, SetLog } from "./progress";

/** Everything lives on this phone. There is no account and no server. */
export type DraftRow = { move: Move; sets: SetLog[] };
/** The workout in progress. Survives closing the app. */
export type Draft = { programId: string; dayId: string; title: string; startedAt: number; warmedUp: boolean; rows: DraftRow[] };
export type State = { v: 1; logs: Log[]; draft: Draft | null; programId: string | null; weekGoal: number };

const KEY = "shiri-fit:v1";
const EMPTY: State = { v: 1, logs: [], draft: null, programId: null, weekGoal: 3 };

let state: State = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function parse(raw: string | null): State {
  try {
    const s = JSON.parse(raw ?? "null");
    if (s && s.v === 1 && Array.isArray(s.logs)) return { ...EMPTY, ...s };
  } catch { /* corrupt data starts fresh */ }
  return EMPTY;
}

function load() {
  if (loaded || typeof localStorage === "undefined") return;
  loaded = true;
  state = parse(localStorage.getItem(KEY));
}

function save(next: State) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode or full: keep working in memory */ }
  listeners.forEach((l) => l());
}

export const getState = () => { load(); return state; };
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { state = parse(e.newValue); cb(); } };
  addEventListener("storage", onStorage);
  return () => { listeners.delete(cb); removeEventListener("storage", onStorage); };
};

/** The saved state. `ready` is false on the server and the first client render, so pages can show a skeleton instead of a flash of "empty". */
export function useStore(): State & { ready: boolean } {
  const snap = useSyncExternalStore(subscribe, getState, () => EMPTY);
  const ready = useSyncExternalStore(subscribe, () => loaded, () => false);
  return { ...snap, ready };
}

export const update = (fn: (s: State) => State) => save(fn(getState()));
export const setDraft = (draft: Draft | null) => update((s) => ({ ...s, draft }));
export const setProgram = (programId: string | null) => update((s) => ({ ...s, programId }));
export const setWeekGoal = (weekGoal: number) => update((s) => ({ ...s, weekGoal: Math.min(7, Math.max(1, weekGoal)) }));

export function addLog(log: Log) {
  update((s) => ({ ...s, logs: [log, ...s.logs], draft: null, programId: log.programId }));
}
export const deleteLog = (id: string) => update((s) => ({ ...s, logs: s.logs.filter((l) => l.id !== id) }));

export const exportData = () => JSON.stringify(getState());
/** Restore a backup. Returns false when the text isn't a Shiri Fit backup. */
export function importData(text: string) {
  const s = parse(text);
  if (s === EMPTY && !/"v"\s*:\s*1/.test(text)) return false;
  save({ ...s, draft: null });
  return true;
}
export const resetData = () => save(EMPTY);

export type { Entry, Log, SetLog };
