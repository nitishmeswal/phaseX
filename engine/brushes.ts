import type { BrushKind } from "./types";

export type BrushCategory =
  | "motion"
  | "morph"
  | "camera"
  | "energy"
  | "interaction"
  | "vibe";

export interface BrushDef {
  id: BrushKind;
  category: BrushCategory;
  label: string;
  symbol: string;
  color: string;
  hint: string;
}

/**
 * Curated palette of motion brushes. The AI brain in /api/brush-to-patch
 * reads (kind, stroke, caption) and produces a SceneGraph patch — adding a
 * new brush is "add to this registry + add to the cheat-sheet prompt".
 */
export const BRUSHES: BrushDef[] = [
  // ─── Motion ─────────────────────────────────────────────────────────
  { id: "flow", category: "motion", label: "Flow", symbol: "—", color: "#7dd3fc",
    hint: "Smooth drift along your stroke" },
  { id: "swirl", category: "motion", label: "Swirl", symbol: "↻", color: "#a78bfa",
    hint: "Vortex / orbit / spiral" },
  { id: "push", category: "motion", label: "Push", symbol: "→", color: "#fb7185",
    hint: "Force objects away dynamically" },
  { id: "pull", category: "motion", label: "Pull", symbol: "←", color: "#60a5fa",
    hint: "Attract objects toward stroke" },
  { id: "bounce", category: "motion", label: "Bounce", symbol: "↕", color: "#34d399",
    hint: "Elastic bouncing reactions" },
  { id: "wave", category: "motion", label: "Wave", symbol: "～", color: "#22d3ee",
    hint: "Ripple waves through neighbors" },
  { id: "drift", category: "motion", label: "Drift", symbol: "≈", color: "#a3a3a3",
    hint: "Subtle ambient floating" },
  { id: "shake", category: "motion", label: "Shake", symbol: "⌇", color: "#f97316",
    hint: "Jitter, vibration, instability" },
  { id: "trail", category: "motion", label: "Trail", symbol: "⤳", color: "#c4b5fd",
    hint: "Delayed trailing motion" },
  { id: "pulse", category: "motion", label: "Pulse", symbol: "♥", color: "#f0abfc",
    hint: "Rhythmic emissive pulsing" },
  { id: "breath", category: "motion", label: "Breath", symbol: "○", color: "#86efac",
    hint: "Organic inhale / exhale" },
  { id: "heartbeat", category: "motion", label: "Heartbeat", symbol: "❤︎", color: "#fb7185",
    hint: "Sharp timed pulse impacts" },

  // ─── Morph & Transformation ─────────────────────────────────────────
  { id: "morph", category: "morph", label: "Morph", symbol: "◆", color: "#34d399",
    hint: "Mesh transforms into another" },
  { id: "stretch", category: "morph", label: "Stretch", symbol: "⇔", color: "#fde047",
    hint: "Elongate & deform geometry" },
  { id: "twist", category: "morph", label: "Twist", symbol: "↺", color: "#a78bfa",
    hint: "Rotational mesh distortion" },
  { id: "fragment", category: "morph", label: "Fragment", symbol: "✦", color: "#60a5fa",
    hint: "Break into shards / particles" },
  { id: "dissolve", category: "morph", label: "Dissolve", symbol: "❀", color: "#e879f9",
    hint: "Fade geometry into noise" },
  { id: "blob", category: "morph", label: "Blob", symbol: "●", color: "#22d3ee",
    hint: "Organic soft-body morphing" },
  { id: "crack", category: "morph", label: "Crack", symbol: "▲", color: "#fb7185",
    hint: "Fracture lines & breaking" },
  { id: "glitch", category: "morph", label: "Glitch", symbol: "▤", color: "#f0abfc",
    hint: "Digital topology corruption" },
  { id: "crystal", category: "morph", label: "Crystal", symbol: "◇", color: "#67e8f9",
    hint: "Crystalline geometric growth" },

  // ─── Camera ─────────────────────────────────────────────────────────
  { id: "orbit_cam", category: "camera", label: "Orbit Cam", symbol: "◐", color: "#cfd6e4",
    hint: "Camera rotates around target" },
  { id: "zoom", category: "camera", label: "Zoom", symbol: "⊙", color: "#cfd6e4",
    hint: "Push-in or pull-out" },
  { id: "follow", category: "camera", label: "Follow", symbol: "→●", color: "#cfd6e4",
    hint: "Camera tracks bound object" },
  { id: "whip", category: "camera", label: "Whip", symbol: "⤳", color: "#cfd6e4",
    hint: "Fast whip-pan transition" },
  { id: "drone", category: "camera", label: "Drone", symbol: "✈", color: "#cfd6e4",
    hint: "Floating cinematic aerial" },
  { id: "focus", category: "camera", label: "Focus", symbol: "◉", color: "#cfd6e4",
    hint: "Reframe on point of interest" },

  // ─── Energy & Shader ────────────────────────────────────────────────
  { id: "glow", category: "energy", label: "Glow", symbol: "☼", color: "#fbbf24",
    hint: "Paint emissive bloom" },
  { id: "electric", category: "energy", label: "Electric", symbol: "⚡", color: "#7dd3fc",
    hint: "Energy arcs / streaks" },
  { id: "neon", category: "energy", label: "Neon", symbol: "✸", color: "#f0abfc",
    hint: "Cyberpunk neon" },
  { id: "fire", category: "energy", label: "Fire", symbol: "▲", color: "#f97316",
    hint: "Flame-like motion" },
  { id: "plasma", category: "energy", label: "Plasma", symbol: "✺", color: "#e879f9",
    hint: "Energetic plasma surface" },
  { id: "hologram", category: "energy", label: "Hologram", symbol: "▦", color: "#22d3ee",
    hint: "Holographic shader feel" },
  { id: "aura", category: "energy", label: "Aura", symbol: "◌", color: "#fde68a",
    hint: "Soft atmospheric energy" },
  { id: "void", category: "energy", label: "Void", symbol: "●", color: "#1f2937",
    hint: "Black-hole absorption distortion" },

  // ─── Interaction ────────────────────────────────────────────────────
  { id: "scroll", category: "interaction", label: "Scroll", symbol: "⇩", color: "#7dd3fc",
    hint: "Bind motion to scroll progress" },
  { id: "snap", category: "interaction", label: "Snap", symbol: "⌗", color: "#a78bfa",
    hint: "Snap between animation states" },
  { id: "chain", category: "interaction", label: "Chain", symbol: "⎯", color: "#34d399",
    hint: "Linked object reactions" },
  { id: "echo", category: "interaction", label: "Echo", symbol: "≡", color: "#fb7185",
    hint: "Repeated delayed copies" },

  // ─── Vibe (semantic AI) ─────────────────────────────────────────────
  { id: "calm", category: "vibe", label: "Calm", symbol: "·", color: "#86efac",
    hint: "Smoothen & stabilize" },
  { id: "chaos", category: "vibe", label: "Chaos", symbol: "✶", color: "#fb7185",
    hint: "Increase unpredictability" },
  { id: "luxury", category: "vibe", label: "Luxury", symbol: "♚", color: "#fbbf24",
    hint: "Slow premium pacing" },
  { id: "organic", category: "vibe", label: "Organic", symbol: "✿", color: "#34d399",
    hint: "Nature-inspired living motion" },
  { id: "dream", category: "vibe", label: "Dream", symbol: "☁", color: "#c4b5fd",
    hint: "Surreal floaty cinematic" },
  { id: "epic", category: "vibe", label: "Epic", symbol: "✦", color: "#fde68a",
    hint: "Dramatic large-scale choreography" },
  { id: "mystery", category: "vibe", label: "Mystery", symbol: "◐", color: "#a78bfa",
    hint: "Hidden / reveal pacing" },
  { id: "alive", category: "vibe", label: "Alive", symbol: "♣︎", color: "#22d3ee",
    hint: "Sentient subtle behavior" },

  // ─── Utility ────────────────────────────────────────────────────────
  { id: "scatter", category: "energy", label: "Scatter", symbol: "✦", color: "#60a5fa",
    hint: "Spawn particles along stroke" },
  { id: "anchor", category: "interaction", label: "Anchor", symbol: "⌖", color: "#cfd6e4",
    hint: "Pin object — lock in place" },
];

export const BRUSH_CATEGORIES: { id: BrushCategory; label: string }[] = [
  { id: "motion", label: "Motion" },
  { id: "morph", label: "Morph" },
  { id: "camera", label: "Camera" },
  { id: "energy", label: "Energy" },
  { id: "interaction", label: "Interact" },
  { id: "vibe", label: "Vibe" },
];

export function getBrush(id: BrushKind): BrushDef {
  return BRUSHES.find((b) => b.id === id) ?? BRUSHES[0];
}
