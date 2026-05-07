"use client";
import * as React from "react";
import { useEngine } from "@/engine/runtime/store";
import { builtInSceneList } from "@/engine/scenes";

export function SceneSwitcher() {
  const sceneId = useEngine((s) => s.sceneGraph.id);
  const setSceneGraph = useEngine((s) => s.setSceneGraph);

  return (
    <div className="pointer-events-auto flex items-center gap-2 rounded-2xl border border-white/10 bg-ink-800/70 backdrop-blur-xl px-2 py-2 shadow-glow">
      {builtInSceneList.map((s) => {
        const active = s.id === sceneId;
        return (
          <button
            key={s.id}
            onClick={() => setSceneGraph(s, { resetProgress: true })}
            className={
              active
                ? "rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold text-white"
                : "rounded-lg px-3 py-1.5 text-xs font-medium text-white/60 hover:bg-white/10 hover:text-white"
            }
            title={s.description}
          >
            {s.name}
          </button>
        );
      })}
    </div>
  );
}
