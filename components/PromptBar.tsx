"use client";
import * as React from "react";
import { useEngine } from "@/engine/runtime/store";
import { SceneGraph } from "@/engine/types";

export function PromptBar() {
  const [prompt, setPrompt] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const setSceneGraph = useEngine((s) => s.setSceneGraph);
  const isGenerating = useEngine((s) => s.isGenerating);
  const setGenerating = useEngine((s) => s.setGenerating);

  const submit = async () => {
    if (!prompt.trim() || isGenerating) return;
    setError(null);
    setGenerating(true);
    try {
      const res = await fetch("/api/generate-scene", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const json = await res.json();
      if (!res.ok) {
        const msg = json.error ?? "Failed to generate scene";
        setError(msg);
        setGenerating(false, msg);
        return;
      }
      const validated = SceneGraph.safeParse(json.scene);
      if (!validated.success) {
        setError("Server returned an invalid scene");
        setGenerating(false, "invalid scene");
        return;
      }
      setSceneGraph(validated.data, { resetProgress: true });
      setGenerating(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Network error";
      setError(msg);
      setGenerating(false, msg);
    }
  };

  return (
    <div className="pointer-events-auto w-full max-w-3xl">
      <div className="rounded-2xl border border-white/10 bg-ink-800/70 backdrop-blur-xl shadow-glow">
        <div className="flex items-center gap-3 px-4 py-3">
          <span className="text-glow-electric/90 text-xs font-mono uppercase tracking-widest">
            prompt
          </span>
          <input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            placeholder="A floating chrome cube descends, vibrates, then morphs into a glowing AI orb…"
            className="flex-1 bg-transparent text-sm text-white placeholder:text-white/30 outline-none"
          />
          <button
            onClick={submit}
            disabled={isGenerating || !prompt.trim()}
            className="rounded-lg bg-glow-electric/90 px-4 py-1.5 text-xs font-semibold text-black hover:bg-glow-electric disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isGenerating ? "Generating…" : "Generate"}
          </button>
        </div>
        {error ? (
          <div className="border-t border-white/10 px-4 py-2 text-xs text-rose-300">
            {error}
          </div>
        ) : null}
      </div>
    </div>
  );
}
