"use client";
import * as React from "react";
import { useEngine } from "@/engine/runtime/store";
import type { SceneObject } from "@/engine/types";

/**
 * Left-rail Layers panel — MotionLab-style scene object tree.
 * Click any object to select it (drives the Inspector). Eye icon toggles
 * visibility. Compact and out of the way; only renders when there are
 * objects in the scene.
 */
export function LayersPanel() {
  const objects = useEngine((s) => s.sceneGraph.objects);
  const selectedId = useEngine((s) => s.selectedObjectId);
  const selectObject = useEngine((s) => s.selectObject);
  const applyPatch = useEngine((s) => s.applyPatch);

  if (!objects || objects.length === 0) return null;

  const toggleVisibility = (obj: SceneObject) => {
    applyPatch({
      upsertObjects: [{ id: obj.id, visible: !obj.visible }],
    });
  };

  return (
    <div className="pointer-events-auto w-60 rounded-2xl border border-white/10 bg-ink-800/70 backdrop-blur-xl p-3 shadow-glow">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[10px] uppercase tracking-widest text-white/40">
          Layers
        </span>
        <span className="text-[10px] text-white/30">{objects.length}</span>
      </div>
      <ul className="flex flex-col gap-0.5 max-h-[320px] overflow-y-auto pr-1">
        {objects.map((o) => {
          const isSelected = selectedId === o.id;
          return (
            <li key={o.id}>
              <div
                className={`group flex items-center gap-2 rounded-md px-2 py-1.5 text-xs transition cursor-pointer ${
                  isSelected
                    ? "bg-glow-electric/15 text-white"
                    : "text-white/65 hover:bg-white/5 hover:text-white"
                }`}
                onClick={() => selectObject(o.id)}
              >
                <GeometryGlyph geo={o.geometry} />
                <span className="truncate flex-1">{o.label ?? o.id}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleVisibility(o);
                  }}
                  className={`text-white/40 hover:text-white text-[11px] leading-none transition ${
                    !o.visible ? "opacity-100" : "opacity-50 group-hover:opacity-100"
                  }`}
                  title={o.visible ? "Hide" : "Show"}
                >
                  {o.visible ? "◉" : "○"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function GeometryGlyph({ geo }: { geo: SceneObject["geometry"] }) {
  const map: Record<SceneObject["geometry"], string> = {
    box: "▢",
    sphere: "○",
    torus: "◯",
    torusKnot: "✺",
    icosahedron: "◇",
    octahedron: "◈",
    tetrahedron: "△",
    dodecahedron: "⬠",
    plane: "▭",
    cylinder: "▮",
    cone: "▲",
    capsule: "⬭",
    ring: "⊙",
  };
  return (
    <span className="text-[12px] leading-none text-white/40 w-3 text-center">
      {map[geo] ?? "•"}
    </span>
  );
}
