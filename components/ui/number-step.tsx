"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";

type Props = { label: string; value: number; onChange: (n: number) => void; step?: number; min?: number; max?: number; decimal?: boolean };

/** − [number] +. Typing works too; the + and − buttons are the fast path between sets. */
export function NumberStep({ label, value, onChange, step = 1, min = 0, max = 999, decimal = false }: Props) {
  const [txt, setTxt] = useState<string | null>(null);
  const clamp = (n: number) => Math.min(max, Math.max(min, Math.round(n * 100) / 100));
  const shown = txt ?? (value ? String(value) : "");
  const btn = "grid h-11 w-9 shrink-0 place-items-center rounded-xl bg-surface-2 text-ink active:scale-90 disabled:opacity-30";
  return (
    <div>
      <span className="block text-center text-[11px] font-semibold text-muted">{label}</span>
      <div className="flex items-center gap-1" dir="ltr">
        <button type="button" aria-label={`${label}: פחות`} disabled={value <= min} onClick={() => onChange(clamp(value - step))} className={btn}><Minus className="h-4 w-4" aria-hidden /></button>
        <input
          aria-label={label}
          inputMode={decimal ? "decimal" : "numeric"}
          value={shown}
          placeholder="0"
          onFocus={(e) => { setTxt(value ? String(value) : ""); e.currentTarget.select(); }}
          onChange={(e) => { setTxt(e.target.value); const n = parseFloat(e.target.value.replace(",", ".")); onChange(Number.isFinite(n) ? clamp(n) : 0); }}
          onBlur={() => setTxt(null)}
          className="h-11 w-full min-w-0 rounded-xl border border-border bg-surface-2 text-center text-base font-bold tabular-nums outline-none focus:border-ink"
        />
        <button type="button" aria-label={`${label}: יותר`} disabled={value >= max} onClick={() => onChange(clamp(value + step))} className={btn}><Plus className="h-4 w-4" aria-hidden /></button>
      </div>
    </div>
  );
}
