import type { Section, SceneGraph, SceneGraphPatch, SceneObject, TimelineEvent } from "../types";

export function applyPatch(graph: SceneGraph, patch: SceneGraphPatch): SceneGraph {
  let next: SceneGraph = { ...graph };

  if (patch.set) {
    if (patch.set.camera) next.camera = { ...next.camera, ...patch.set.camera } as SceneGraph["camera"];
    if (patch.set.lighting) next.lighting = { ...next.lighting, ...patch.set.lighting } as SceneGraph["lighting"];
    if (patch.set.background)
      next.background = { ...next.background, ...patch.set.background } as SceneGraph["background"];
    if (patch.set.postFx) next.postFx = { ...next.postFx, ...patch.set.postFx } as SceneGraph["postFx"];
  }

  if (patch.upsertObjects && patch.upsertObjects.length) {
    const byId = new Map(next.objects.map((o) => [o.id, o]));
    for (const upd of patch.upsertObjects) {
      const existing = byId.get(upd.id);
      if (existing) {
        byId.set(upd.id, { ...existing, ...(upd as Partial<SceneObject>) } as SceneObject);
      } else {
        byId.set(upd.id, {
          type: "primitive",
          geometry: "box",
          material: { type: "chrome" },
          position: [0, 0, 0],
          rotation: [0, 0, 0],
          scale: 1,
          visible: true,
          ...upd,
        } as SceneObject);
      }
    }
    next.objects = Array.from(byId.values());
  }

  if (patch.removeObjects && patch.removeObjects.length) {
    const rm = new Set(patch.removeObjects);
    next.objects = next.objects.filter((o) => !rm.has(o.id));
    next.timeline = next.timeline.filter((t) => !rm.has(t.target));
  }

  if (patch.upsertTimeline && patch.upsertTimeline.length) {
    const byId = new Map(
      next.timeline.map((t, i) => [t.id ?? `__idx_${i}`, t] as const)
    );
    for (const upd of patch.upsertTimeline) {
      const key = upd.id ?? `${upd.target}@${upd.at}`;
      byId.set(key, upd as TimelineEvent);
    }
    next.timeline = Array.from(byId.values());
  }

  if (patch.removeTimeline && patch.removeTimeline.length) {
    const rm = new Set(patch.removeTimeline);
    next.timeline = next.timeline.filter((t) => !t.id || !rm.has(t.id));
  }

  if (patch.addBrushStrokes && patch.addBrushStrokes.length) {
    next.brushStrokes = [...(next.brushStrokes ?? []), ...patch.addBrushStrokes];
  }

  if (patch.upsertSections && patch.upsertSections.length) {
    const byId = new Map<string, Section>(
      (next.sections ?? []).map((s) => [s.id, s] as const)
    );
    for (const upd of patch.upsertSections) byId.set(upd.id, upd);
    next.sections = Array.from(byId.values());
  }

  if (patch.removeSections && patch.removeSections.length) {
    const rm = new Set(patch.removeSections);
    next.sections = (next.sections ?? []).filter((s) => !rm.has(s.id));
  }

  return next;
}
