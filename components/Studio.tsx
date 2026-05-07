"use client";
import * as React from "react";
import { SceneRuntime } from "@/engine/runtime/SceneRuntime";
import { useEngine } from "@/engine/runtime/store";
import { builtInScenes, heroCubeToOrb } from "@/engine/scenes";
import { PromptBar } from "./PromptBar";
import { SceneSwitcher } from "./SceneSwitcher";
import { Inspector } from "./Inspector";
import { ModeToggle } from "./ModeToggle";
import { Scrubber } from "./Scrubber";
import { ScrollDriver } from "./ScrollDriver";
import { BrushPalette } from "./BrushPalette";
import { DrawingOverlay } from "./DrawingOverlay";
import { Onboarding } from "./Onboarding";
import { SectionsHud } from "./SectionsHud";
import { SectionsRail } from "./SectionsRail";
import { MakeAliveButton } from "./MakeAliveButton";
import { LayersPanel } from "./LayersPanel";
import type { BrushKind } from "@/engine/types";

export function Studio() {
  const mode = useEngine((s) => s.mode);
  const setSceneGraph = useEngine((s) => s.setSceneGraph);
  const initialized = React.useRef(false);

  const [brush, setBrush] = React.useState<BrushKind>("flow");
  const [bindToObject, setBindToObject] = React.useState<string | null>(null);
  const [caption, setCaption] = React.useState("");

  React.useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    const fromUrl =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("scene")
        : null;
    const initial = (fromUrl && builtInScenes[fromUrl]) || heroCubeToOrb;
    setSceneGraph(initial, { resetProgress: true });
  }, [setSceneGraph]);

  return (
    <>
      <div className="fixed inset-0">
        <SceneRuntime />
        <DrawingOverlay
          enabled={mode === "draw"}
          brush={brush}
          bindToObject={bindToObject}
          caption={caption}
        />

        {/* Top bar */}
        <div className="absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-4 p-4 pointer-events-none">
          <div className="flex items-center gap-3">
            <Brand />
            <ModeToggle />
          </div>
          <div className="flex-1 flex justify-center">
            <PromptBar />
          </div>
          <SceneSwitcher />
        </div>

        {/* Right rail */}
        <div className="absolute right-4 top-24 z-10 pointer-events-none">
          <Inspector />
        </div>

        {/* Cinematic hero copy + sections rail */}
        <SectionsHud />
        <SectionsRail />

        {/* Make Alive — promote draft to production via AI */}
        <div className="absolute right-4 bottom-20 z-20 pointer-events-none">
          <MakeAliveButton />
        </div>

        {/* Left rail (Layers always; Brush palette only in draw mode) */}
        <div className="absolute left-4 top-24 z-10 pointer-events-none flex flex-col gap-3">
          <LayersPanel />
          {mode === "draw" ? (
            <BrushPalette
              brush={brush}
              setBrush={setBrush}
              bindToObject={bindToObject}
              setBindToObject={setBindToObject}
              caption={caption}
              setCaption={setCaption}
            />
          ) : null}
        </div>

        {/* Bottom scrubber */}
        <div className="absolute inset-x-0 bottom-0 z-10 flex justify-center p-4 pointer-events-none">
          <Scrubber />
        </div>

        {/* Onboarding tour (bottom-left, above scrubber) */}
        <div className="absolute left-4 bottom-20 z-20 pointer-events-none">
          <Onboarding />
        </div>
      </div>

      {/* Hidden scroll spacer drives `progress` */}
      <ScrollDriver heightVh={400} />
    </>
  );
}

function Brand() {
  return (
    <div className="pointer-events-auto rounded-xl border border-white/10 bg-ink-800/70 backdrop-blur-xl px-3 py-2 shadow-glow">
      <div className="flex items-center gap-2">
        <span className="block h-2 w-2 rounded-full bg-glow-electric shadow-[0_0_10px_#7dd3fc]" />
        <span className="text-xs font-bold tracking-wide text-white">SCENE ENGINE</span>
        <span className="text-[10px] font-mono uppercase tracking-widest text-white/40">
          v0.1
        </span>
      </div>
    </div>
  );
}
