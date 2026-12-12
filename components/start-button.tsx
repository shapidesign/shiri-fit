"use client";

import { Play } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { newDraft } from "@/lib/session";
import { getState, setDraft, setProgram } from "@/lib/store";

/** Starts a program day. Asks first when another workout is still open. */
export function StartButton({ programId, dayId, label = "להתחיל", variant = "primary", size = "md", className = "" }: { programId: string; dayId: string; label?: string; variant?: "primary" | "strong"; size?: "md" | "lg"; className?: string }) {
  const router = useRouter();
  const [ask, setAsk] = useState(false);

  function go() {
    const d = newDraft(getState().logs, programId, dayId);
    if (!d) return;
    setDraft(d);
    setProgram(programId);
    router.push("/session");
  }
  function click() {
    const open = getState().draft;
    if (!open) return go();
    if (open.programId === programId && open.dayId === dayId) return router.push("/session");
    setAsk(true);
  }

  return (
    <>
      <Button variant={variant} size={size} className={className} onClick={click}><Play className="h-4 w-4" aria-hidden /> {label}</Button>
      <Sheet open={ask} onClose={() => setAsk(false)} title="יש אימון פתוח">
        <div className="space-y-2">
          <p className="mb-3 text-sm text-muted">אפשר להמשיך בו, או להתחיל את הזה במקומו. האימון הפתוח יימחק.</p>
          <Button size="lg" className="w-full" onClick={() => { setAsk(false); router.push("/session"); }}>להמשיך באימון הפתוח</Button>
          <Button size="lg" variant="secondary" className="w-full" onClick={() => { setAsk(false); go(); }}>להתחיל את הזה</Button>
        </div>
      </Sheet>
    </>
  );
}
