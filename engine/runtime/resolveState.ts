import type { SceneObject, TimelineEvent } from "../types";
import { ease, clamp01, type EaseName } from "./easing";

export interface ResolvedState {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  opacity: number;
  emissiveIntensity: number;
  morphProgress: number;
  visible: boolean;
}

function asScaleVec(s: SceneObject["scale"]): [number, number, number] {
  if (Array.isArray(s)) return [s[0], s[1], s[2]];
  return [s, s, s];
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function lerpVec3(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

export function resolveState(
  obj: SceneObject,
  events: TimelineEvent[],
  progress: number
): ResolvedState {
  const initial: ResolvedState = {
    position: [...obj.position] as [number, number, number],
    rotation: [...obj.rotation] as [number, number, number],
    scale: asScaleVec(obj.scale),
    opacity: obj.material.opacity ?? 1,
    emissiveIntensity: obj.material.emissiveIntensity ?? 0,
    morphProgress: obj.morph?.progress ?? 0,
    visible: obj.visible,
  };

  const sorted = [...events]
    .filter((e) => e.target === obj.id)
    .sort((a, b) => a.at - b.at);

  let state = { ...initial };

  for (const ev of sorted) {
    const start = ev.at;
    const end = ev.at + (ev.duration ?? 0);
    if (progress < start) continue;
    const t = end <= start ? 1 : clamp01((progress - start) / (end - start));
    const eased = ease(ev.ease as EaseName | undefined, t);

    if (ev.to.position) {
      state.position = lerpVec3(state.position, ev.to.position, eased);
    }
    if (ev.to.rotation) {
      state.rotation = lerpVec3(state.rotation, ev.to.rotation, eased);
    }
    if (ev.to.scale !== undefined) {
      const target = Array.isArray(ev.to.scale)
        ? (ev.to.scale as [number, number, number])
        : ([ev.to.scale, ev.to.scale, ev.to.scale] as [number, number, number]);
      state.scale = lerpVec3(state.scale, target, eased);
    }
    if (ev.to.opacity !== undefined) {
      state.opacity = lerp(state.opacity, ev.to.opacity, eased);
    }
    if (ev.to.emissiveIntensity !== undefined) {
      state.emissiveIntensity = lerp(
        state.emissiveIntensity,
        ev.to.emissiveIntensity,
        eased
      );
    }
    if (ev.to.morphProgress !== undefined) {
      state.morphProgress = lerp(state.morphProgress, ev.to.morphProgress, eased);
    }
    if (ev.to.visible !== undefined && eased >= 0.999) {
      state.visible = ev.to.visible;
    }
  }

  return state;
}

export function resolveCamera(
  base: { position: [number, number, number]; target: [number, number, number]; fov: number },
  scrollPath:
    | { at: number; position?: [number, number, number]; target?: [number, number, number]; fov?: number }[]
    | undefined,
  progress: number
) {
  if (!scrollPath || scrollPath.length === 0) return base;
  const sorted = [...scrollPath].sort((a, b) => a.at - b.at);
  let prev = { at: 0, position: base.position, target: base.target, fov: base.fov };
  let next = { ...prev };
  for (let i = 0; i < sorted.length; i++) {
    const k = {
      at: sorted[i].at,
      position: sorted[i].position ?? prev.position,
      target: sorted[i].target ?? prev.target,
      fov: sorted[i].fov ?? prev.fov,
    };
    if (progress <= k.at) {
      next = k;
      break;
    }
    prev = k;
    next = k;
  }
  if (next.at === prev.at) return next;
  const t = clamp01((progress - prev.at) / (next.at - prev.at));
  return {
    position: lerpVec3(prev.position, next.position, t),
    target: lerpVec3(prev.target, next.target, t),
    fov: lerp(prev.fov, next.fov, t),
  };
}
