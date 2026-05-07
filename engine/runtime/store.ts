"use client";
import { create } from "zustand";
import type { SceneGraph, SceneGraphPatch, BrushStroke } from "../types";
import { applyPatch } from "./patch";

export type EngineMode = "view" | "draw" | "inspect";

interface EngineState {
  sceneGraph: SceneGraph;
  progress: number;
  mode: EngineMode;
  selectedObjectId: string | null;
  hoveredObjectId: string | null;
  isGenerating: boolean;
  generationError: string | null;
  history: SceneGraph[];
  setSceneGraph: (graph: SceneGraph, options?: { resetProgress?: boolean }) => void;
  applyPatch: (patch: SceneGraphPatch) => void;
  setProgress: (p: number) => void;
  setMode: (m: EngineMode) => void;
  selectObject: (id: string | null) => void;
  hoverObject: (id: string | null) => void;
  setGenerating: (g: boolean, err?: string | null) => void;
  addBrushStroke: (stroke: BrushStroke) => void;
  undo: () => void;
}

export const useEngine = create<EngineState>((set, get) => ({
  sceneGraph: {
    id: "empty",
    name: "Empty",
    background: { type: "solid", color: "#07070a" },
    camera: { position: [0, 0, 6], target: [0, 0, 0], fov: 50 },
    lighting: {
      preset: "studio",
      ambient: 0.4,
      keyLight: { color: "#ffffff", intensity: 1.2, position: [4, 6, 4] },
    },
    objects: [],
    timeline: [],
    brushStrokes: [],
    sections: [],
    scrollDriven: true,
    autoplayDuration: 0,
  },
  progress: 0,
  mode: "view",
  selectedObjectId: null,
  hoveredObjectId: null,
  isGenerating: false,
  generationError: null,
  history: [],

  setSceneGraph: (graph, options) =>
    set((s) => ({
      history: [s.sceneGraph, ...s.history].slice(0, 20),
      sceneGraph: graph,
      progress: options?.resetProgress ? 0 : s.progress,
      selectedObjectId: null,
    })),

  applyPatch: (patch) => {
    const next = applyPatch(get().sceneGraph, patch);
    set((s) => ({
      history: [s.sceneGraph, ...s.history].slice(0, 20),
      sceneGraph: next,
    }));
  },

  setProgress: (p) => set({ progress: Math.min(1, Math.max(0, p)) }),
  setMode: (m) => set({ mode: m }),
  selectObject: (id) => set({ selectedObjectId: id }),
  hoverObject: (id) => set({ hoveredObjectId: id }),
  setGenerating: (g, err = null) => set({ isGenerating: g, generationError: err }),

  addBrushStroke: (stroke) =>
    set((s) => ({
      sceneGraph: {
        ...s.sceneGraph,
        brushStrokes: [...(s.sceneGraph.brushStrokes ?? []), stroke],
      },
    })),

  undo: () =>
    set((s) => {
      if (s.history.length === 0) return s;
      const [prev, ...rest] = s.history;
      return { sceneGraph: prev, history: rest };
    }),
}));
