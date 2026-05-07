"use client";
import * as React from "react";
import { useEngine } from "@/engine/runtime/store";
import { SceneGraphPatch } from "@/engine/types";

export function Inspector() {
  const sceneGraph = useEngine((s) => s.sceneGraph);
  const selectedId = useEngine((s) => s.selectedObjectId);
  const applyPatch = useEngine((s) => s.applyPatch);
  const undo = useEngine((s) => s.undo);
  const [instruction, setInstruction] = React.useState("");
  const [editing, setEditing] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const obj = selectedId
    ? sceneGraph.objects.find((o) => o.id === selectedId) ?? null
    : null;

  const submit = async () => {
    if (!instruction.trim() || editing) return;
    setEditing(true);
    setError(null);
    try {
      const res = await fetch("/api/edit-scene", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scene: sceneGraph,
          instruction,
          selectedObjectId: selectedId ?? undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Edit failed");
        setEditing(false);
        return;
      }
      const validated = SceneGraphPatch.safeParse(json.patch);
      if (!validated.success) {
        setError("Server returned an invalid patch");
        setEditing(false);
        return;
      }
      applyPatch(validated.data);
      setInstruction("");
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
      setEditing(false);
    }
  };

  return (
    <aside className="pointer-events-auto w-[320px] max-h-[70vh] overflow-y-auto rounded-2xl border border-white/10 bg-ink-800/80 backdrop-blur-xl p-4 shadow-glow text-white">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold">Inspector</h3>
        <button
          onClick={undo}
          className="rounded-md px-2 py-1 text-[10px] uppercase tracking-widest text-white/60 hover:bg-white/10 hover:text-white"
        >
          ← Undo
        </button>
      </div>

      {!obj ? (
        <div className="text-xs text-white/50 leading-relaxed">
          Switch to <span className="text-glow-electric">Inspect</span> mode and click any
          object on the canvas to edit it. You can issue natural-language tweaks like:
          <ul className="mt-2 space-y-1 list-disc list-inside text-white/40">
            <li>&ldquo;slower&rdquo;</li>
            <li>&ldquo;more glow&rdquo;</li>
            <li>&ldquo;move this up&rdquo;</li>
            <li>&ldquo;morph into a torus&rdquo;</li>
            <li>&ldquo;chrome → plasma&rdquo;</li>
          </ul>
        </div>
      ) : (
        <div className="space-y-3 text-xs">
          <div>
            <div className="text-[10px] uppercase tracking-widest text-white/40">
              Selected
            </div>
            <div className="text-white font-mono">{obj.label ?? obj.id}</div>
            <div className="text-white/50">
              {obj.geometry} · {obj.material.type}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 text-[10px] font-mono text-white/60">
            <div>
              <div className="text-white/40">pos</div>
              {obj.position.map((v) => v.toFixed(2)).join(", ")}
            </div>
            <div>
              <div className="text-white/40">rot</div>
              {obj.rotation.map((v) => v.toFixed(2)).join(", ")}
            </div>
            <div>
              <div className="text-white/40">scale</div>
              {Array.isArray(obj.scale)
                ? obj.scale.map((v) => v.toFixed(2)).join(", ")
                : obj.scale.toFixed(2)}
            </div>
          </div>
        </div>
      )}

      <div className="mt-4 border-t border-white/10 pt-3">
        <label className="text-[10px] uppercase tracking-widest text-white/40">
          Natural-language edit
        </label>
        <textarea
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
          rows={3}
          placeholder={obj ? "slower, more glow, …" : "Make the bloom stronger, switch to night lighting, add a hop to all spheres…"}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              submit();
            }
          }}
          className="mt-1 w-full resize-none rounded-lg border border-white/10 bg-black/30 px-2 py-1.5 text-xs text-white placeholder:text-white/30 outline-none focus:border-glow-electric/50"
        />
        <button
          onClick={submit}
          disabled={editing || !instruction.trim()}
          className="mt-2 w-full rounded-lg bg-glow-violet/90 px-3 py-1.5 text-xs font-semibold text-black hover:bg-glow-violet disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {editing ? "Editing…" : "Apply edit"}
        </button>
        {error ? (
          <div className="mt-2 text-[11px] text-rose-300">{error}</div>
        ) : null}
      </div>

      <div className="mt-4 border-t border-white/10 pt-3">
        <div className="text-[10px] uppercase tracking-widest text-white/40 mb-2">
          Scene
        </div>
        <div className="font-mono text-[10px] text-white/50">
          {sceneGraph.objects.length} objects · {sceneGraph.timeline.length} timeline events
        </div>
      </div>
    </aside>
  );
}
