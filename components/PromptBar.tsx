"use client";
import * as React from "react";
import { useEngine } from "@/engine/runtime/store";
import { SceneGraph } from "@/engine/types";
import { EXAMPLE_PROMPTS, EXAMPLE_CATEGORIES, type ExamplePrompt } from "@/engine/examplePrompts";

export function PromptBar() {
  const [prompt, setPrompt] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [examplesOpen, setExamplesOpen] = React.useState(false);
  const setSceneGraph = useEngine((s) => s.setSceneGraph);
  const isGenerating = useEngine((s) => s.isGenerating);
  const setGenerating = useEngine((s) => s.setGenerating);

  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!examplesOpen) return;
    const onClickAway = (e: MouseEvent) => {
      if (!containerRef.current) return;
      if (!containerRef.current.contains(e.target as Node)) setExamplesOpen(false);
    };
    document.addEventListener("mousedown", onClickAway);
    return () => document.removeEventListener("mousedown", onClickAway);
  }, [examplesOpen]);

  const submit = async (text?: string) => {
    const value = (text ?? prompt).trim();
    if (!value || isGenerating) return;
    setError(null);
    setGenerating(true);
    try {
      const res = await fetch("/api/generate-scene", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: value }),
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

  const applyExample = (ex: ExamplePrompt) => {
    setPrompt(ex.prompt);
    setExamplesOpen(false);
    submit(ex.prompt);
  };

  return (
    <div className="pointer-events-auto w-full max-w-3xl" ref={containerRef}>
      <div className="rounded-2xl border border-white/10 bg-ink-800/70 backdrop-blur-xl shadow-glow">
        <div className="flex items-center gap-3 px-4 py-3">
          <span className="text-glow-electric/90 text-xs font-mono uppercase tracking-widest shrink-0">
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
            onClick={() => setExamplesOpen((v) => !v)}
            className="rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-white/70 hover:bg-white/10 hover:text-white shrink-0"
            title="Pick a curated example prompt"
          >
            ✨ Examples
          </button>
          <button
            onClick={() => submit()}
            disabled={isGenerating || !prompt.trim()}
            className="rounded-lg bg-glow-electric/90 px-4 py-1.5 text-xs font-semibold text-black hover:bg-glow-electric disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
          >
            {isGenerating ? "Generating…" : "Generate"}
          </button>
        </div>
        {error ? (
          <div className="border-t border-white/10 px-4 py-2 text-xs text-rose-300">
            {error}
          </div>
        ) : null}
        {examplesOpen ? (
          <div className="border-t border-white/10 px-3 py-3 max-h-[420px] overflow-y-auto">
            <div className="mb-2 text-[10px] uppercase tracking-widest text-white/40 px-1">
              Curated examples — click to generate
            </div>
            {EXAMPLE_CATEGORIES.map((cat) => {
              const items = EXAMPLE_PROMPTS.filter((p) => p.category === cat.id);
              if (items.length === 0) return null;
              return (
                <div key={cat.id} className="mb-3 last:mb-0">
                  <div className="mb-1 text-[9px] uppercase tracking-widest text-glow-electric/70 px-1">
                    {cat.label}
                  </div>
                  <div className="grid grid-cols-1 gap-1">
                    {items.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => applyExample(p)}
                        className="text-left rounded-lg border border-white/10 px-3 py-2 hover:border-glow-electric/40 hover:bg-white/5 transition"
                      >
                        <div className="text-xs font-semibold text-white">{p.title}</div>
                        <div className="text-[11px] text-white/50 line-clamp-2 mt-0.5">
                          {p.prompt}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : null}
      </div>
    </div>
  );
}
