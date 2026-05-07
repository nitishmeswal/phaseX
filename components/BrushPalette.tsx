"use client";
import * as React from "react";
import { useEngine } from "@/engine/runtime/store";
import type { BrushKind } from "@/engine/types";
import { BRUSHES, BRUSH_CATEGORIES, type BrushCategory } from "@/engine/brushes";

interface Props {
  brush: BrushKind;
  setBrush: (b: BrushKind) => void;
  bindToObject: string | null;
  setBindToObject: (id: string | null) => void;
  caption: string;
  setCaption: (c: string) => void;
}

export function BrushPalette({
  brush,
  setBrush,
  bindToObject,
  setBindToObject,
  caption,
  setCaption,
}: Props) {
  const objects = useEngine((s) => s.sceneGraph.objects);
  const [tab, setTab] = React.useState<BrushCategory>("motion");

  const visible = BRUSHES.filter((b) => b.category === tab);

  return (
    <div className="pointer-events-auto w-[280px] rounded-2xl border border-white/10 bg-ink-800/85 backdrop-blur-xl p-3 shadow-glow text-white">
      <div className="mb-2 flex items-center justify-between">
        <div className="text-[10px] uppercase tracking-widest text-white/40">
          Motion brushes
        </div>
        <div className="text-[10px] font-mono text-white/40">{BRUSHES.length}</div>
      </div>

      {/* Category tabs */}
      <div className="mb-2 flex flex-wrap gap-1">
        {BRUSH_CATEGORIES.map((c) => {
          const active = tab === c.id;
          return (
            <button
              key={c.id}
              onClick={() => setTab(c.id)}
              className={
                active
                  ? "rounded-md bg-white/15 px-2 py-1 text-[10px] font-semibold text-white"
                  : "rounded-md px-2 py-1 text-[10px] font-medium text-white/50 hover:bg-white/10 hover:text-white"
              }
            >
              {c.label}
            </button>
          );
        })}
      </div>

      {/* Brush grid */}
      <div className="grid grid-cols-2 gap-1.5 max-h-[280px] overflow-y-auto pr-1">
        {visible.map((b) => {
          const active = brush === b.id;
          return (
            <button
              key={b.id}
              onClick={() => setBrush(b.id)}
              title={b.hint}
              className={
                active
                  ? "flex items-center gap-2 rounded-lg border-2 px-2 py-1.5 text-left transition"
                  : "flex items-center gap-2 rounded-lg border border-white/10 px-2 py-1.5 text-left hover:border-white/30 transition"
              }
              style={active ? { borderColor: b.color, backgroundColor: `${b.color}15` } : undefined}
            >
              <span className="text-base leading-none w-4 text-center" style={{ color: b.color }}>
                {b.symbol}
              </span>
              <span className="flex-1 text-[11px] truncate">{b.label}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 border-t border-white/10 pt-3">
        <label className="text-[10px] uppercase tracking-widest text-white/40">
          Bind to object
        </label>
        <select
          value={bindToObject ?? ""}
          onChange={(e) => setBindToObject(e.target.value || null)}
          className="mt-1 w-full rounded-lg border border-white/10 bg-black/30 px-2 py-1.5 text-xs text-white outline-none"
        >
          <option value="">— let AI decide —</option>
          {objects.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label ?? o.id}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-2">
        <label className="text-[10px] uppercase tracking-widest text-white/40">
          Caption (optional)
        </label>
        <input
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="e.g. fast, glitchy, settles at end"
          className="mt-1 w-full rounded-lg border border-white/10 bg-black/30 px-2 py-1.5 text-xs text-white placeholder:text-white/30 outline-none"
        />
      </div>

      <div className="mt-3 text-[10px] text-white/40 leading-relaxed">
        Doodle on the canvas. The brain converts your stroke into scene-graph edits using the selected brush.
      </div>
    </div>
  );
}
