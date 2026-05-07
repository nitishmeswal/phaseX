import type { SceneGraph, SceneObject, TimelineEvent } from "../types";

const COUNT = 7;
const objects: SceneObject[] = [];
const timeline: TimelineEvent[] = [];

const palette = [
  "#7dd3fc",
  "#a78bfa",
  "#f0abfc",
  "#fbbf24",
  "#34d399",
  "#fb7185",
  "#60a5fa",
];

for (let i = 0; i < COUNT; i++) {
  const id = `ball_${i}`;
  const x = (i - (COUNT - 1) / 2) * 1.0;
  objects.push({
    id,
    label: `Ball ${i}`,
    type: "primitive",
    geometry: "sphere",
    geometryArgs: [0.32, 32, 32],
    material: {
      type: "plasma",
      color: palette[i % palette.length],
      emissive: palette[i % palette.length],
      emissiveIntensity: 1.2,
      metalness: 0.3,
      roughness: 0.25,
    },
    position: [x, -1, 0],
    rotation: [0, 0, 0],
    scale: 1,
    alive: { hop: 0.45 + (i % 3) * 0.05, wobble: 0.18, spin: [0.3, 0.6, 0] },
    visible: true,
  });
  timeline.push({
    id: `${id}-pop`,
    at: 0.15 + i * 0.07,
    duration: 0.1,
    target: id,
    ease: "back.out",
    to: { scale: 1.7 },
  });
  timeline.push({
    id: `${id}-settle`,
    at: 0.32 + i * 0.07,
    duration: 0.18,
    target: id,
    ease: "elastic.out",
    to: { scale: 1 },
  });
}

export const hoppingSpheres: SceneGraph = {
  id: "hopping-spheres",
  name: "Hopping plasma spheres",
  description:
    "Seven plasma spheres hop along the floor with squash/stretch, popping in turn as the user scrolls.",
  background: { type: "solid", color: "#07070a" },
  fog: { color: "#07070a", near: 10, far: 26 },
  camera: {
    position: [0, 0.5, 6],
    target: [0, -0.4, 0],
    fov: 50,
  },
  lighting: {
    preset: "night",
    ambient: 0.25,
    keyLight: { color: "#7dd3fc", intensity: 0.9, position: [2, 5, 5] },
  },
  postFx: { bloom: { intensity: 1.4, threshold: 0.3, radius: 0.9 } },
  objects,
  timeline,
  brushStrokes: [],
  sections: [],
  scrollDriven: true,
  autoplayDuration: 0,
};
