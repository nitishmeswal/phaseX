"use client";
import * as React from "react";
import { useEngine } from "@/engine/runtime/store";
import { findActiveSection } from "@/engine/runtime/sections";

/**
 * Right-edge scene-card column. Mirrors the look of MotionLab's right
 * rail / Coca-Cola's section list — vertical stack of numbered chips,
 * one per Section. Click to seek scroll progress to the centre of that
 * section's range.
 */
export function SectionsRail() {
  const sections = useEngine((s) => s.sceneGraph.sections);
  const progress = useEngine((s) => s.progress);
  const setProgress = useEngine((s) => s.setProgress);
  if (!sections || sections.length === 0) return null;

  const active = findActiveSection(progress, sections);

  return (
    <aside className="pointer-events-auto fixed right-4 top-1/2 -translate-y-1/2 z-30 hidden md:flex flex-col gap-2">
      {sections.map((s, i) => {
        const isActive = active?.index === i;
        const num = String(i + 1).padStart(2, "0");
        return (
          <button
            key={s.id}
            onClick={() => setProgress((s.range[0] + s.range[1]) / 2)}
            className={`group flex items-center gap-3 rounded-l-xl border border-r-0 border-white/10 px-3 py-2 text-left transition ${
              isActive
                ? "bg-white/10 text-white"
                : "bg-black/30 text-white/50 hover:text-white hover:bg-white/5"
            }`}
            style={{
              borderLeft: `3px solid ${
                isActive ? s.accentColor ?? "#7dd3fc" : "transparent"
              }`,
              minWidth: "180px",
            }}
            title={s.label}
          >
            <span
              className="text-[10px] font-semibold tracking-widest"
              style={{
                color: isActive ? s.accentColor ?? "#7dd3fc" : "#ffffff80",
              }}
            >
              {num}
            </span>
            <span className="text-xs font-medium truncate">{s.label}</span>
          </button>
        );
      })}
    </aside>
  );
}
