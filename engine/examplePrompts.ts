/**
 * Curated example prompts for the cinematic web engine.
 * Each one is hand-picked to demo a specific capability of the brain
 * (morph, multi-object choreography, ambient motion, camera path, etc.)
 * so the user can test the engine without paying token cost on phrasing.
 */
export interface ExamplePrompt {
  id: string;
  category: "hero" | "story" | "ambient" | "product" | "abstract";
  title: string;
  prompt: string;
}

export const EXAMPLE_PROMPTS: ExamplePrompt[] = [
  // ─── Hero ─────────────────────────────────────────────────────
  {
    id: "chrome-cube-orb",
    category: "hero",
    title: "Chrome cube → AI orb",
    prompt:
      "A floating chrome cube descends slowly, vibrates with anticipation, then morphs into a glowing amber AI orb as the user scrolls. Subtle bloom and a vignette. Studio lighting.",
  },
  {
    id: "amber-pulse-orbit",
    category: "hero",
    title: "Amber pulse with orbiting cubes",
    prompt:
      "A glowing amber sphere pulses while three small chrome cubes orbit around it slowly. As scroll progresses the cubes drift outward and the sphere brightens. Night lighting.",
  },
  {
    id: "torus-knot-reveal",
    category: "hero",
    title: "Torus-knot cinematic reveal",
    prompt:
      "A slowly-rotating violet torus knot at the centre of the screen. Camera orbits around it as the user scrolls; ambient electric particles drift around it. Plasma material.",
  },

  // ─── Story (Coca-Cola style) ──────────────────────────────────
  {
    id: "can-to-bottle",
    category: "story",
    title: "Can → Bottle (Coca-Cola flow)",
    prompt:
      "A red cylinder (the can) sits in the centre of the hero. As scroll begins, particles burst outward, swirl, then reform into an elongated capsule (the bottle). Sunset lighting, soft bloom, subtle chromatic aberration.",
  },
  {
    id: "shape-shift-trio",
    category: "story",
    title: "Cube → Sphere → TorusKnot",
    prompt:
      "A single chrome primitive sits centre-stage. Across scroll progress it morphs from cube → sphere → torus knot, with violet-pink emissive surges between each transition. Studio lighting, strong bloom.",
  },
  {
    id: "fragment-rebuild",
    category: "story",
    title: "Fragment & rebuild",
    prompt:
      "An obsidian icosahedron sits in the centre. As scroll progresses it fragments into a dozen tetrahedral shards that scatter outward, then reverse and reform into a glowing plasma sphere.",
  },

  // ─── Ambient ──────────────────────────────────────────────────
  {
    id: "breathing-grid",
    category: "ambient",
    title: "Breathing grid wall",
    prompt:
      "A 6x4 wall of small chrome cubes that all breathe in unison. As scroll progresses a violet pulse wave ripples across the wall row by row.",
  },
  {
    id: "drifting-spheres",
    category: "ambient",
    title: "Drifting plasma spheres",
    prompt:
      "Seven plasma spheres of cycling colours float gently in a loose hexagonal pattern, drifting with subtle wobble and emitting soft bloom. No timeline events — pure ambient.",
  },
  {
    id: "neon-cathedral",
    category: "ambient",
    title: "Neon cathedral",
    prompt:
      "A grid of tall thin obsidian capsules forming a corridor. Pink and blue neon emissive lines run along the floor. Camera dollies forward through the corridor as the user scrolls. Night preset, heavy bloom.",
  },

  // ─── Product ──────────────────────────────────────────────────
  {
    id: "product-spotlight",
    category: "product",
    title: "Product spotlight (chrome capsule)",
    prompt:
      "A chrome capsule centred on a dark reflective floor. A single key light from upper-right. Slow rotation. Camera pushes in from fov 60 to fov 35 across scroll. Studio HDRI.",
  },
  {
    id: "luxury-watch",
    category: "product",
    title: "Luxury — slow cinematic pacing",
    prompt:
      "A small obsidian torus floating above a reflective floor. Sunset lighting, deep vignette, very slow ease-in-out rotation. Premium quiet feel.",
  },

  // ─── Abstract ─────────────────────────────────────────────────
  {
    id: "hopping-spheres",
    category: "abstract",
    title: "Hopping plasma spheres",
    prompt:
      "Seven plasma spheres hop along an invisible floor with squash and stretch. Each pops in turn as the user scrolls. Cycle through cyan, violet, pink, amber, emerald.",
  },
  {
    id: "scatter-galaxy",
    category: "abstract",
    title: "Scatter galaxy",
    prompt:
      "Twenty small glowing spheres scattered in a spiral galaxy pattern, slowly rotating around the y-axis. Mix of plasma and hologram materials. Strong bloom, dark background.",
  },
];

export const EXAMPLE_CATEGORIES: { id: ExamplePrompt["category"]; label: string }[] = [
  { id: "hero", label: "Hero" },
  { id: "story", label: "Story" },
  { id: "ambient", label: "Ambient" },
  { id: "product", label: "Product" },
  { id: "abstract", label: "Abstract" },
];
