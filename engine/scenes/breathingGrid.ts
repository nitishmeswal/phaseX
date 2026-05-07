import type { SceneGraph, SceneObject, TimelineEvent } from "../types";

const COLS = 5;
const ROWS = 4;
const SPACING = 1.05;

const objects: SceneObject[] = [];
const timeline: TimelineEvent[] = [];

for (let r = 0; r < ROWS; r++) {
  for (let c = 0; c < COLS; c++) {
    const id = `cell_${r}_${c}`;
    const x = (c - (COLS - 1) / 2) * SPACING;
    const y = (r - (ROWS - 1) / 2) * SPACING;
    const phaseSeed = (r * COLS + c) / (ROWS * COLS);
    objects.push({
      id,
      label: `Cell ${r},${c}`,
      type: "primitive",
      geometry: "box",
      geometryArgs: [0.7, 0.7, 0.7],
      material: {
        type: "chrome",
        color: "#cfd6e4",
        metalness: 0.95,
        roughness: 0.2,
        emissive: "#a78bfa",
        emissiveIntensity: 0,
      },
      position: [x, y, 0],
      rotation: [0, 0, 0],
      scale: 1,
      alive: { breathe: 0.06 + phaseSeed * 0.04, spin: [0, 0.1, 0] },
      visible: true,
    });
    timeline.push({
      id: `${id}-pulse`,
      at: 0.3 + phaseSeed * 0.4,
      duration: 0.08,
      target: id,
      ease: "back.out",
      to: { emissiveIntensity: 1.8, scale: 1.3 },
    });
    timeline.push({
      id: `${id}-relax`,
      at: 0.45 + phaseSeed * 0.4,
      duration: 0.18,
      target: id,
      ease: "power2.out",
      to: { emissiveIntensity: 0, scale: 1 },
    });
  }
}

export const breathingGrid: SceneGraph = {
  id: "breathing-grid",
  name: "Breathing grid",
  description:
    "A 5x4 grid of chrome cubes breathes, then ripples a violet pulse across the wall as the user scrolls.",
  background: { type: "solid", color: "#0c0c12" },
  fog: { color: "#0c0c12", near: 8, far: 22 },
  camera: {
    position: [0, 0, 7.5],
    target: [0, 0, 0],
    fov: 45,
    scrollPath: [
      { at: 0, position: [0, 0, 8.5], target: [0, 0, 0] },
      { at: 1, position: [0, 0, 5.5], target: [0, 0, 0] },
    ],
  },
  lighting: {
    preset: "warehouse",
    ambient: 0.5,
    keyLight: { color: "#a78bfa", intensity: 0.9, position: [0, 4, 6] },
  },
  postFx: { bloom: { intensity: 1.0, threshold: 0.5, radius: 0.8 } },
  objects,
  timeline,
  brushStrokes: [],
  sections: [],
  scrollDriven: true,
  autoplayDuration: 0,
};
