/**
 * Local-first brush executor.
 *
 * Most motion brushes are pure math — path-follow, swirl, scatter, alive
 * tweaks — and don't actually need Claude. This module turns
 * (brush, stroke, target) into a SceneGraphPatch deterministically on the
 * client, saving an API round-trip.
 *
 * Returns null when the brush genuinely needs semantic interpretation
 * (vibe brushes, morph geometry choice, or a non-trivial caption); the
 * caller should then fall back to /api/brush-to-patch.
 */
import type {
  BrushKind,
  BrushStroke,
  SceneGraph,
  SceneGraphPatch,
  SceneObject,
  TimelineEvent,
} from "../types";

type Vec3 = [number, number, number];

const PALETTE = ["#7dd3fc", "#a78bfa", "#f0abfc", "#fbbf24", "#34d399", "#fb7185"];

/**
 * Brushes that always require AI semantic interpretation — these always
 * fall through to the /api/brush-to-patch route.
 */
const SEMANTIC_BRUSHES = new Set<BrushKind>([
  // Vibe — taste-driven
  "calm",
  "chaos",
  "luxury",
  "organic",
  "dream",
  "epic",
  "mystery",
  "alive",
  // Morph — geometry choice depends on context/caption
  "morph",
  "blob",
  "crystal",
  "fragment",
  "dissolve",
]);

export interface LocalBrushArgs {
  brush: BrushKind;
  points3D: Vec3[];
  caption?: string;
  bindToObject?: string | null;
  scene: SceneGraph;
}

export function shouldHandleLocally(brush: BrushKind, caption?: string): boolean {
  if (SEMANTIC_BRUSHES.has(brush)) return false;
  // A meaningful caption (>2 chars) should be interpreted by AI even for
  // deterministic brushes.
  if (caption && caption.trim().length > 2) return false;
  return true;
}

export function executeLocalBrush(args: LocalBrushArgs): SceneGraphPatch | null {
  const { brush, points3D, scene, bindToObject } = args;
  if (!shouldHandleLocally(brush, args.caption)) return null;
  if (points3D.length < 2) return null;

  const target = pickTarget(scene, bindToObject ?? null, points3D);
  const targetObj = target ? scene.objects.find((o) => o.id === target) : undefined;
  const start = points3D[0];
  const end = points3D[points3D.length - 1];
  const centroid = avg(points3D);
  const id = `${brush}_${Date.now().toString(36)}`;

  switch (brush) {
    case "flow":
    case "scroll":
      return target ? pathFollowPatch(target, points3D, "power2.inOut", id) : null;

    case "swirl":
      return target ? swirlPatch(target, points3D, centroid, id) : null;

    case "push":
      return target ? pushPatch(target, start, end, id) : null;

    case "pull":
      return target ? pullPatch(target, end, id) : null;

    case "bounce":
      return target ? bouncePatch(target, points3D, id) : null;

    case "wave":
      return wavePatch(scene, points3D, id);

    case "drift":
      return target ? alivePatch(target, { float: 0.4, jitter: 0.05 }) : null;

    case "shake":
      return target ? alivePatch(target, { jitter: 0.3 }) : null;

    case "trail":
      return target && targetObj ? trailPatch(targetObj, id) : null;

    case "pulse":
      return target
        ? alivePatch(target, { breathe: 0.15, pulse: 1.0 }, { emissiveIntensity: 1.5 })
        : null;

    case "breath":
      return target ? alivePatch(target, { breathe: 0.2, float: 0.3 }) : null;

    case "heartbeat":
      return target ? heartbeatPatch(target, id) : null;

    case "stretch":
      return target ? stretchPatch(target, id) : null;

    case "twist":
      return target ? twistPatch(target, id) : null;

    case "glitch":
      return target ? glitchPatch(target, id) : null;

    case "crack":
      return target
        ? alivePatch(target, { jitter: 0.15 }, { emissiveIntensity: 1.5 })
        : null;

    case "orbit_cam":
      return orbitCamPatch();

    case "zoom":
      return zoomPatch();

    case "follow":
      return target && targetObj ? followCamPatch(targetObj) : null;

    case "whip":
      return whipCamPatch();

    case "drone":
      return droneCamPatch();

    case "focus":
      return target && targetObj ? focusCamPatch(targetObj) : null;

    case "glow":
      return target
        ? materialPatch(target, {
            emissive: "#fbbf24",
            emissiveIntensity: 2.0,
          }, { bloom: { intensity: 1.4, threshold: 0.4, radius: 0.85 } })
        : null;

    case "electric":
      return target
        ? materialPatch(
            target,
            { emissive: "#7dd3fc", emissiveIntensity: 2.5 },
            undefined,
            { jitter: 0.2 },
            "hologram"
          )
        : null;

    case "neon":
      return target
        ? materialPatch(
            target,
            { emissive: "#f0abfc", emissiveIntensity: 2.2 },
            undefined,
            undefined,
            "glow"
          )
        : null;

    case "fire":
      return target
        ? materialPatch(
            target,
            { color: "#f97316", emissiveIntensity: 2.0 },
            undefined,
            { float: 0.6, jitter: 0.1 },
            "plasma"
          )
        : null;

    case "plasma":
      return target
        ? materialPatch(
            target,
            { emissive: "#e879f9", emissiveIntensity: 1.8 },
            undefined,
            { pulse: 1.2, spin: [0.4, 0.6, 0] },
            "plasma"
          )
        : null;

    case "hologram":
      return target
        ? materialPatch(
            target,
            { opacity: 0.7 },
            undefined,
            { breathe: 0.1 },
            "hologram"
          )
        : null;

    case "aura":
      return target
        ? materialPatch(target, { emissiveIntensity: 1.5 }, {
            bloom: { intensity: 1.2, threshold: 0.4, radius: 0.85 },
            vignette: 0.4,
          })
        : null;

    case "void":
      return target ? voidPatch(target, id) : null;

    case "scatter":
      return scatterPatch(points3D);

    case "snap":
      return target ? snapPatch(target, points3D, id) : null;

    case "chain":
      return chainPatch(scene, id);

    case "echo":
      return target && targetObj ? echoPatch(targetObj) : null;

    case "anchor":
      return target ? anchorPatch(target, scene) : null;

    default:
      return null;
  }
}

// ── Target selection ────────────────────────────────────────────────

function pickTarget(
  scene: SceneGraph,
  bindToObject: string | null,
  points3D: Vec3[]
): string | null {
  if (bindToObject) return bindToObject;
  if (scene.objects.length === 0) return null;
  const c = avg(points3D);
  let bestId = scene.objects[0].id;
  let bestD = Number.POSITIVE_INFINITY;
  for (const o of scene.objects) {
    const d = dist(o.position, c);
    if (d < bestD) {
      bestD = d;
      bestId = o.id;
    }
  }
  return bestId;
}

// ── Patch builders ──────────────────────────────────────────────────

function pathFollowPatch(
  target: string,
  points: Vec3[],
  ease: string,
  id: string
): SceneGraphPatch {
  const N = Math.min(8, Math.max(4, points.length));
  const sampled = resample(points, N);
  const events: TimelineEvent[] = sampled.map((p, i) => ({
    id: `${id}_${i}`,
    at: i / Math.max(1, sampled.length - 1),
    duration: 0.05,
    target,
    ease: ease as TimelineEvent["ease"],
    to: { position: p },
  }));
  return { upsertTimeline: events };
}

function swirlPatch(
  target: string,
  points: Vec3[],
  centroid: Vec3,
  id: string
): SceneGraphPatch {
  const radius =
    points.reduce((s, p) => s + dist(p, centroid), 0) / Math.max(1, points.length);
  const N = 6;
  const events: TimelineEvent[] = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    events.push({
      id: `${id}_${i}`,
      at: i / N,
      duration: 0.05,
      target,
      ease: "sine.inOut",
      to: {
        position: [
          centroid[0] + Math.cos(a) * radius,
          centroid[1] + Math.sin(a) * radius,
          centroid[2],
        ],
      },
    });
  }
  return {
    upsertObjects: [{ id: target, alive: { spin: [0, 1.0, 0] } }],
    upsertTimeline: events,
  };
}

function pushPatch(target: string, start: Vec3, end: Vec3, id: string): SceneGraphPatch {
  return {
    upsertObjects: [{ id: target, alive: { jitter: 0.1 } }],
    upsertTimeline: [
      {
        id: `${id}_a`,
        at: 0.0,
        duration: 0.4,
        target,
        ease: "back.out",
        to: { position: start },
      },
      {
        id: `${id}_b`,
        at: 0.5,
        duration: 0.4,
        target,
        ease: "back.out",
        to: { position: end },
      },
    ],
  };
}

function pullPatch(target: string, end: Vec3, id: string): SceneGraphPatch {
  const far: Vec3 = [end[0] * 3, end[1] * 3, end[2] * 3];
  return {
    upsertTimeline: [
      { id: `${id}_a`, at: 0.0, duration: 0.4, target, ease: "power3.in", to: { position: far } },
      { id: `${id}_b`, at: 0.6, duration: 0.4, target, ease: "power3.in", to: { position: end } },
    ],
  };
}

function bouncePatch(target: string, points: Vec3[], id: string): SceneGraphPatch {
  const events = pathFollowPatch(target, points, "elastic.out", id).upsertTimeline ?? [];
  return {
    upsertObjects: [{ id: target, alive: { hop: 0.6, wobble: 0.3 } }],
    upsertTimeline: events,
  };
}

function wavePatch(scene: SceneGraph, points: Vec3[], id: string): SceneGraphPatch {
  const c = avg(points);
  const events: TimelineEvent[] = [];
  scene.objects.forEach((o, idx) => {
    if (dist(o.position, c) > 2.5) return;
    events.push({
      id: `${id}_${o.id}`,
      at: Math.min(0.95, (idx % 6) * 0.12),
      duration: 0.1,
      target: o.id,
      ease: "sine.inOut",
      to: { position: [o.position[0], o.position[1] + 0.4, o.position[2]] },
    });
  });
  return events.length > 0 ? { upsertTimeline: events } : { upsertObjects: [] };
}

function alivePatch(
  target: string,
  alive: SceneObject["alive"],
  material?: { emissiveIntensity?: number }
): SceneGraphPatch {
  const obj: Partial<SceneObject> & { id: string } = { id: target };
  if (alive) obj.alive = alive;
  if (material?.emissiveIntensity !== undefined) {
    obj.material = { type: "chrome", emissiveIntensity: material.emissiveIntensity };
  }
  return { upsertObjects: [obj] };
}

function trailPatch(targetObj: SceneObject, id: string): SceneGraphPatch {
  const opacities = [0.6, 0.4, 0.2];
  const offsets: Vec3[] = [
    [-0.3, 0, 0],
    [-0.6, 0, 0],
    [-0.9, 0, 0],
  ];
  return {
    upsertObjects: opacities.map((op, i) => ({
      id: `${targetObj.id}_echo_${i + 1}`,
      geometry: targetObj.geometry,
      material: { ...targetObj.material, opacity: op },
      position: [
        targetObj.position[0] + offsets[i][0],
        targetObj.position[1] + offsets[i][1],
        targetObj.position[2] + offsets[i][2],
      ] as Vec3,
      scale: targetObj.scale,
    })),
  };
}

function heartbeatPatch(target: string, id: string): SceneGraphPatch {
  return {
    upsertTimeline: [0.2, 0.5, 0.8].map((at, i) => ({
      id: `${id}_${i}`,
      at,
      duration: 0.05,
      target,
      ease: "elastic.out" as const,
      to: { scale: 1.25 },
    })),
  };
}

function stretchPatch(target: string, id: string): SceneGraphPatch {
  return {
    upsertTimeline: [
      {
        id: `${id}_in`,
        at: 0.4,
        duration: 0.3,
        target,
        ease: "back.out",
        to: { scale: [1.5, 0.6, 1.5] as Vec3 },
      },
      {
        id: `${id}_out`,
        at: 0.75,
        duration: 0.2,
        target,
        ease: "power2.inOut",
        to: { scale: 1 },
      },
    ],
  };
}

function twistPatch(target: string, id: string): SceneGraphPatch {
  return {
    upsertTimeline: [
      { id: `${id}_a`, at: 0, duration: 0.3, target, ease: "sine.inOut", to: { rotation: [0, 0, 0] } },
      {
        id: `${id}_b`,
        at: 0.5,
        duration: 0.5,
        target,
        ease: "power2.inOut",
        to: { rotation: [0, Math.PI * 1.2, 0] },
      },
    ],
  };
}

function glitchPatch(target: string, id: string): SceneGraphPatch {
  return {
    upsertObjects: [{ id: target, alive: { jitter: 0.4 } }],
    upsertTimeline: [
      { id: `${id}_a`, at: 0.4, duration: 0.02, target, ease: "linear", to: { opacity: 0.3 } },
      { id: `${id}_b`, at: 0.5, duration: 0.02, target, ease: "linear", to: { opacity: 1.0 } },
      { id: `${id}_c`, at: 0.6, duration: 0.02, target, ease: "linear", to: { opacity: 0.5 } },
      { id: `${id}_d`, at: 0.7, duration: 0.02, target, ease: "linear", to: { opacity: 1.0 } },
    ],
  };
}

function orbitCamPatch(): SceneGraphPatch {
  const radius = 6;
  const path = [];
  for (let i = 0; i <= 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    path.push({
      at: i / 6,
      position: [Math.cos(a) * radius, 1, Math.sin(a) * radius] as Vec3,
      target: [0, 0, 0] as Vec3,
    });
  }
  return { set: { camera: { scrollPath: path } } };
}

function zoomPatch(): SceneGraphPatch {
  return {
    set: {
      camera: {
        scrollPath: [
          { at: 0, fov: 60 },
          { at: 0.5, fov: 45 },
          { at: 1, fov: 32 },
        ],
      },
    },
  };
}

function followCamPatch(target: SceneObject): SceneGraphPatch {
  return {
    set: {
      camera: {
        scrollPath: [
          { at: 0, target: target.position },
          { at: 1, target: target.position },
        ],
      },
    },
  };
}

function whipCamPatch(): SceneGraphPatch {
  return {
    set: {
      camera: {
        scrollPath: [
          { at: 0.0, position: [-6, 0, 6] },
          { at: 0.4, position: [-6, 0, 6] },
          { at: 0.5, position: [6, 0, 6] },
          { at: 1.0, position: [6, 0, 6] },
        ],
      },
    },
  };
}

function droneCamPatch(): SceneGraphPatch {
  return {
    set: {
      camera: {
        scrollPath: [
          { at: 0, position: [4, 1, 6] },
          { at: 0.5, position: [-2, 4, 6] },
          { at: 1, position: [4, 6, 4] },
        ],
      },
    },
  };
}

function focusCamPatch(target: SceneObject): SceneGraphPatch {
  return {
    set: {
      camera: {
        fov: 28,
        target: target.position,
      },
    },
  };
}

type MaterialType = SceneObject["material"]["type"];
type PartialMaterial = Omit<Partial<SceneObject["material"]>, "type">;
type PostFxValue = NonNullable<NonNullable<SceneGraphPatch["set"]>["postFx"]>;

function materialPatch(
  target: string,
  material: PartialMaterial,
  postFx?: PostFxValue,
  alive?: SceneObject["alive"],
  type?: MaterialType
): SceneGraphPatch {
  const obj: Partial<SceneObject> & { id: string } = {
    id: target,
    material: { type: type ?? "chrome", ...material },
  };
  if (alive) obj.alive = alive;
  const patch: SceneGraphPatch = { upsertObjects: [obj] };
  if (postFx) patch.set = { postFx };
  return patch;
}

function voidPatch(target: string, id: string): SceneGraphPatch {
  return {
    upsertObjects: [{ id: target, alive: { spin: [0, 2, 0] } }],
    upsertTimeline: [
      { id: `${id}_a`, at: 0, duration: 0.5, target, ease: "power2.in", to: { scale: 1 } },
      { id: `${id}_b`, at: 0.8, duration: 0.2, target, ease: "power2.in", to: { scale: 0.1 } },
    ],
    set: { postFx: { chromaticAberration: 0.005 } },
  };
}

function scatterPatch(points: Vec3[]): SceneGraphPatch {
  const N = 10;
  const sampled = resample(points, N);
  return {
    upsertObjects: sampled.map((p, i) => ({
      id: `particle_${Date.now().toString(36)}_${i}`,
      geometry: "sphere" as const,
      material: {
        type: "plasma" as const,
        color: PALETTE[i % PALETTE.length],
        emissive: PALETTE[i % PALETTE.length],
        emissiveIntensity: 1.5,
      },
      position: p,
      scale: 0.15,
      alive: { float: 0.4, spin: [0.5, 0.8, 0] as Vec3 },
    })),
  };
}

function snapPatch(target: string, points: Vec3[], id: string): SceneGraphPatch {
  const mid = points[Math.floor(points.length / 2)];
  const start = points[0];
  const end = points[points.length - 1];
  return {
    upsertTimeline: [
      { id: `${id}_a`, at: 0.2, duration: 0.02, target, ease: "linear", to: { position: start } },
      { id: `${id}_b`, at: 0.5, duration: 0.02, target, ease: "linear", to: { position: mid } },
      { id: `${id}_c`, at: 0.8, duration: 0.02, target, ease: "linear", to: { position: end } },
    ],
  };
}

function chainPatch(scene: SceneGraph, id: string): SceneGraphPatch {
  return {
    upsertTimeline: scene.objects.slice(0, 6).map((o, i) => ({
      id: `${id}_${o.id}`,
      at: 0.2 + i * 0.1,
      duration: 0.05,
      target: o.id,
      ease: "elastic.out" as const,
      to: { scale: 1.2 },
    })),
  };
}

function echoPatch(targetObj: SceneObject): SceneGraphPatch {
  return {
    upsertObjects: [1, 2].map((i) => ({
      id: `${targetObj.id}_echo_${i}`,
      geometry: targetObj.geometry,
      material: { ...targetObj.material, opacity: i === 1 ? 0.5 : 0.3 },
      position: [
        targetObj.position[0] + i * 0.4,
        targetObj.position[1],
        targetObj.position[2],
      ] as Vec3,
      scale: targetObj.scale,
    })),
  };
}

function anchorPatch(target: string, scene: SceneGraph): SceneGraphPatch {
  const ids = scene.timeline.filter((t) => t.target === target && t.id).map((t) => t.id!);
  return ids.length > 0 ? { removeTimeline: ids } : { upsertObjects: [{ id: target }] };
}

// ── Math helpers ────────────────────────────────────────────────────

function avg(pts: Vec3[]): Vec3 {
  let x = 0,
    y = 0,
    z = 0;
  for (const p of pts) {
    x += p[0];
    y += p[1];
    z += p[2];
  }
  const n = Math.max(1, pts.length);
  return [x / n, y / n, z / n];
}

function dist(a: Vec3, b: Vec3): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

function resample(pts: Vec3[], N: number): Vec3[] {
  if (pts.length <= N) return pts;
  const step = (pts.length - 1) / (N - 1);
  const out: Vec3[] = [];
  for (let i = 0; i < N; i++) out.push(pts[Math.round(i * step)]);
  return out;
}
