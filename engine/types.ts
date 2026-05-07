import { z } from "zod";

const Vec3 = z.tuple([z.number(), z.number(), z.number()]);
const Vec3Default = (d: [number, number, number]) => Vec3.default(d);

export const Geometry = z.enum([
  "box",
  "sphere",
  "torus",
  "torusKnot",
  "icosahedron",
  "octahedron",
  "tetrahedron",
  "dodecahedron",
  "plane",
  "cylinder",
  "cone",
  "capsule",
  "ring",
]);

export const MaterialType = z.enum([
  "chrome",
  "glow",
  "glass",
  "plasma",
  "matte",
  "wireframe",
  "obsidian",
  "hologram",
]);

export const Material = z.object({
  type: MaterialType.default("chrome"),
  color: z.string().optional(),
  emissive: z.string().optional(),
  emissiveIntensity: z.number().min(0).max(8).optional(),
  metalness: z.number().min(0).max(1).optional(),
  roughness: z.number().min(0).max(1).optional(),
  opacity: z.number().min(0).max(1).optional(),
  wireframe: z.boolean().optional(),
});
export type Material = z.infer<typeof Material>;

export const Alive = z.object({
  breathe: z.number().min(0).max(1).optional(),
  float: z.number().min(0).max(2).optional(),
  spin: Vec3.optional(),
  hop: z.number().min(0).max(2).optional(),
  wobble: z.number().min(0).max(1).optional(),
  pulse: z.number().min(0).max(2).optional(),
  jitter: z.number().min(0).max(0.5).optional(),
});
export type Alive = z.infer<typeof Alive>;

export const Morph = z.object({
  targetGeometry: Geometry,
  progress: z.number().min(0).max(1).default(0),
});
export type Morph = z.infer<typeof Morph>;

export const SceneObject = z.object({
  id: z.string(),
  label: z.string().optional(),
  type: z.literal("primitive").default("primitive"),
  geometry: Geometry,
  geometryArgs: z.array(z.number()).optional(),
  material: Material.default({ type: "chrome" }),
  position: Vec3Default([0, 0, 0]),
  rotation: Vec3Default([0, 0, 0]),
  scale: z.union([Vec3, z.number()]).default(1),
  alive: Alive.optional(),
  morph: Morph.optional(),
  visible: z.boolean().default(true),
});
export type SceneObject = z.infer<typeof SceneObject>;

export const Easing = z
  .enum([
    "linear",
    "power1.in",
    "power1.out",
    "power1.inOut",
    "power2.in",
    "power2.out",
    "power2.inOut",
    "power3.in",
    "power3.out",
    "power3.inOut",
    "expo.in",
    "expo.out",
    "expo.inOut",
    "back.in",
    "back.out",
    "back.inOut",
    "elastic.in",
    "elastic.out",
    "elastic.inOut",
    "sine.in",
    "sine.out",
    "sine.inOut",
  ])
  .default("power2.inOut");

export const TimelineEvent = z.object({
  id: z.string().optional(),
  at: z.number().min(0).max(1),
  duration: z.number().min(0).max(1).default(0.1),
  target: z.string(),
  ease: Easing.optional(),
  to: z
    .object({
      position: Vec3.optional(),
      rotation: Vec3.optional(),
      scale: z.union([Vec3, z.number()]).optional(),
      opacity: z.number().min(0).max(1).optional(),
      emissiveIntensity: z.number().min(0).max(8).optional(),
      morphProgress: z.number().min(0).max(1).optional(),
      visible: z.boolean().optional(),
    })
    .default({}),
});
export type TimelineEvent = z.infer<typeof TimelineEvent>;

export const Camera = z.object({
  position: Vec3Default([0, 0, 6]),
  target: Vec3Default([0, 0, 0]),
  fov: z.number().min(15).max(120).default(50),
  scrollPath: z
    .array(
      z.object({
        at: z.number().min(0).max(1),
        position: Vec3.optional(),
        target: Vec3.optional(),
        fov: z.number().min(15).max(120).optional(),
      })
    )
    .optional(),
});
export type Camera = z.infer<typeof Camera>;

export const Lighting = z.object({
  preset: z
    .enum(["studio", "night", "sunset", "warehouse", "dawn", "city", "park"])
    .default("studio"),
  ambient: z.number().min(0).max(2).default(0.4),
  keyLight: z
    .object({
      color: z.string().default("#ffffff"),
      intensity: z.number().min(0).max(8).default(1.2),
      position: Vec3Default([4, 6, 4]),
    })
    .default({
      color: "#ffffff",
      intensity: 1.2,
      position: [4, 6, 4],
    }),
});
export type Lighting = z.infer<typeof Lighting>;

export const Background = z.object({
  type: z.enum(["solid", "gradient", "stars"]).default("solid"),
  color: z.string().default("#07070a"),
  colorB: z.string().optional(),
});
export type Background = z.infer<typeof Background>;

export const Fog = z.object({
  color: z.string().default("#07070a"),
  near: z.number().default(8),
  far: z.number().default(30),
});
export type Fog = z.infer<typeof Fog>;

export const PostFx = z.object({
  bloom: z
    .object({
      intensity: z.number().min(0).max(3).default(0.7),
      threshold: z.number().min(0).max(1).default(0.4),
      radius: z.number().min(0).max(2).default(0.85),
    })
    .optional(),
  chromaticAberration: z.number().min(0).max(0.02).optional(),
  vignette: z.number().min(0).max(1).optional(),
});
export type PostFx = z.infer<typeof PostFx>;

export const BrushKind = z.enum([
  // Motion
  "flow",
  "swirl",
  "push",
  "pull",
  "bounce",
  "wave",
  "drift",
  "shake",
  "trail",
  "pulse",
  "breath",
  "heartbeat",
  // Morph & Transformation
  "morph",
  "stretch",
  "twist",
  "fragment",
  "dissolve",
  "blob",
  "crack",
  "glitch",
  "crystal",
  // Camera
  "orbit_cam",
  "zoom",
  "follow",
  "whip",
  "drone",
  "focus",
  // Energy & Shader
  "glow",
  "electric",
  "neon",
  "fire",
  "plasma",
  "hologram",
  "aura",
  "void",
  // Interaction
  "scroll",
  "snap",
  "chain",
  "echo",
  // Vibe / semantic
  "calm",
  "chaos",
  "luxury",
  "organic",
  "dream",
  "epic",
  "mystery",
  "alive",
  // Utility
  "scatter",
  "anchor",
]);
export type BrushKind = z.infer<typeof BrushKind>;

/**
 * A Section is a single scroll-driven chapter of the experience — like a
 * stanza in the Coca-Cola "Can → Bottle → Glass → Together" page. Each
 * section owns:
 *   • a sub-range of overall scroll progress [from, to]
 *   • optional hero copy (eyebrow / title / body / cta) that fades in
 *   • optional camera / lighting / postFx overrides applied while active
 *
 * Sections are PURELY a UX layer on top of the existing 0..1 timeline —
 * they don't change how object timelines work, they just give the page
 * its narrative spine and let users navigate.
 */
export const SectionCopy = z.object({
  eyebrow: z.string().optional(),
  title: z.string().optional(),
  body: z.string().optional(),
  cta: z.string().optional(),
});
export type SectionCopy = z.infer<typeof SectionCopy>;

export const Section = z.object({
  id: z.string(),
  label: z.string(),
  range: z.tuple([z.number().min(0).max(1), z.number().min(0).max(1)]),
  copy: SectionCopy.optional(),
  cameraOverride: Camera.partial().optional(),
  lightingOverride: Lighting.partial().optional(),
  postFxOverride: PostFx.optional(),
  accentColor: z.string().optional(),
});
export type Section = z.infer<typeof Section>;

export const BrushStroke = z.object({
  id: z.string(),
  brush: BrushKind,
  points3D: z.array(Vec3),
  caption: z.string().optional(),
  bindToObject: z.string().optional(),
  color: z.string().optional(),
});
export type BrushStroke = z.infer<typeof BrushStroke>;

export const SceneGraph = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  background: Background.default({ type: "solid", color: "#07070a" }),
  fog: Fog.optional(),
  camera: Camera.default({
    position: [0, 0, 6],
    target: [0, 0, 0],
    fov: 50,
  }),
  lighting: Lighting.default({
    preset: "studio",
    ambient: 0.4,
    keyLight: { color: "#ffffff", intensity: 1.2, position: [4, 6, 4] },
  }),
  postFx: PostFx.optional(),
  objects: z.array(SceneObject).default([]),
  timeline: z.array(TimelineEvent).default([]),
  brushStrokes: z.array(BrushStroke).default([]),
  sections: z.array(Section).default([]),
  scrollDriven: z.boolean().default(true),
  autoplayDuration: z.number().min(0).max(60).default(0),
});
export type SceneGraph = z.infer<typeof SceneGraph>;

export const SceneGraphPatch = z.object({
  set: z
    .object({
      camera: Camera.partial().optional(),
      lighting: Lighting.partial().optional(),
      background: Background.partial().optional(),
      postFx: PostFx.optional(),
    })
    .optional(),
  upsertObjects: z.array(SceneObject.partial().extend({ id: z.string() })).optional(),
  removeObjects: z.array(z.string()).optional(),
  upsertTimeline: z.array(TimelineEvent).optional(),
  removeTimeline: z.array(z.string()).optional(),
  addBrushStrokes: z.array(BrushStroke).optional(),
  upsertSections: z.array(Section).optional(),
  removeSections: z.array(z.string()).optional(),
});
export type SceneGraphPatch = z.infer<typeof SceneGraphPatch>;
