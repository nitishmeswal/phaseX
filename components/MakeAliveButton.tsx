"use client";
import * as React from "react";
import { useEngine } from "@/engine/runtime/store";
import { SceneGraph } from "@/engine/types";

/**
 * "Make Alive" — promotes the current draft scene (cubes, spheres, rough
 * placements) into a production-quality version via Claude. Adds:
 *   • better materials & lighting preset
 *   • subtle alive behaviours (breathe / float / pulse) on hero objects
 *   • polished post-fx (bloom, vignette, chromatic aberration)
 *   • a 3-section narrative spine if there are no sections yet
 *   • cinematic camera path
 *
 * Idea: user blocks out the scene roughly with brushes, then one click
 * upgrades it to "the real thing". Until that click, no AI tokens are
 * spent on visual polish.
 */
export function MakeAliveButton() {
  const sceneGraph = useEngine((s) => s.sceneGraph);
  const setSceneGraph = useEngine((s) => s.setSceneGraph);
  const isGenerating = useEngine((s) => s.isGenerating);
  const setGenerating = useEngine((s) => s.setGenerating);
  const [ok, setOk] = React.useState(false);

  const isEmpty = sceneGraph.objects.length === 0;

  const run = async () => {
    if (isGenerating || isEmpty) return;
    setGenerating(true);
    setOk(false);
    try {
      const res = await fetch("/api/make-alive", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sceneGraph }),
      });
      const data = await res.json();
      if (!res.ok || !data.sceneGraph) {
        throw new Error(data.error || "Failed to upgrade");
      }
      const validated = SceneGraph.safeParse(data.sceneGraph);
      if (!validated.success) {
        throw new Error("Invalid upgraded scene from AI");
      }
      setSceneGraph(validated.data);
      setOk(true);
      setTimeout(() => setOk(false), 1800);
    } catch (e) {
      console.error("Make Alive failed", e);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <button
      onClick={run}
      disabled={isGenerating || isEmpty}
      className={`pointer-events-auto group flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold backdrop-blur-xl transition shadow-glow ${
        isEmpty
          ? "border-white/5 bg-black/30 text-white/30 cursor-not-allowed"
          : ok
            ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
            : "border-glow-amber/40 bg-gradient-to-br from-glow-amber/15 via-glow-violet/15 to-glow-electric/15 text-white hover:from-glow-amber/25 hover:via-glow-violet/25 hover:to-glow-electric/25"
      }`}
      title={
        isEmpty
          ? "Generate or load a scene first"
          : "Promote this draft to a production-quality cinematic scene"
      }
    >
      <span className="text-base leading-none">{ok ? "✓" : "✨"}</span>
      <span>
        {isGenerating
          ? "Promoting…"
          : ok
            ? "Alive!"
            : "Make Alive"}
      </span>
    </button>
  );
}
