"use client";
import * as React from "react";
import { useEngine } from "@/engine/runtime/store";

export function Scrubber() {
  const progress = useEngine((s) => s.progress);
  const setProgress = useEngine((s) => s.setProgress);

  return (
    <div className="pointer-events-auto w-full max-w-3xl rounded-2xl border border-white/10 bg-ink-800/70 backdrop-blur-xl px-4 py-3 shadow-glow">
      <div className="flex items-center gap-3">
        <span className="text-[10px] font-mono uppercase tracking-widest text-white/40">
          scroll progress
        </span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.001}
          value={progress}
          onChange={(e) => setProgress(parseFloat(e.target.value))}
          className="flex-1 accent-glow-electric"
        />
        <span className="font-mono text-[11px] text-white/60 w-10 text-right">
          {(progress * 100).toFixed(0)}%
        </span>
      </div>
    </div>
  );
}
