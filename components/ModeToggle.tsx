"use client";
import * as React from "react";
import { useEngine, type EngineMode } from "@/engine/runtime/store";

const MODES: { id: EngineMode; label: string; hint: string }[] = [
  { id: "view", label: "View", hint: "Watch the cinematic" },
  { id: "draw", label: "Draw", hint: "Motion brushes — doodle to choreograph" },
  { id: "inspect", label: "Inspect", hint: "Click any object to edit" },
];

export function ModeToggle() {
  const mode = useEngine((s) => s.mode);
  const setMode = useEngine((s) => s.setMode);

  return (
    <div className="pointer-events-auto inline-flex items-center gap-1 rounded-xl border border-white/10 bg-ink-800/70 backdrop-blur-xl p-1 shadow-glow">
      {MODES.map((m) => {
        const active = mode === m.id;
        return (
          <button
            key={m.id}
            onClick={() => setMode(m.id)}
            title={m.hint}
            className={
              active
                ? "rounded-lg bg-glow-electric/90 px-3 py-1.5 text-xs font-bold text-black"
                : "rounded-lg px-3 py-1.5 text-xs font-medium text-white/70 hover:bg-white/10 hover:text-white"
            }
          >
            {m.label}
          </button>
        );
      })}
    </div>
  );
}
