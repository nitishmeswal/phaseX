import type { Section } from "../types";

/**
 * Section-aware lookup helpers. The runtime treats sections as a UX layer
 * on top of the global 0..1 scroll progress — these utilities turn the
 * global progress into "which section am I in?" and "how far into it?".
 */

export interface ActiveSection {
  index: number;
  section: Section;
  /** 0..1 progress within the section's own range. */
  localProgress: number;
  /**
   * Soft fade signal in [0, 1] showing how "in" this section we are.
   * 1 in the body, easing down to 0 at the edges so HUD copy can fade
   * cleanly between sections.
   */
  presence: number;
}

const FADE = 0.06; // 6% of total progress used for cross-section fade.

export function findActiveSection(
  progress: number,
  sections: Section[]
): ActiveSection | null {
  if (!sections || sections.length === 0) return null;
  // Pick the section whose centre is closest to progress so adjacent
  // ranges don't double-count when they touch at a boundary.
  let best: ActiveSection | null = null;
  let bestDist = Infinity;
  for (let i = 0; i < sections.length; i++) {
    const s = sections[i];
    const [from, to] = s.range;
    const span = Math.max(1e-6, to - from);
    const localProgress = clamp01((progress - from) / span);
    const centre = (from + to) / 2;
    const dist = Math.abs(progress - centre);
    if (dist < bestDist) {
      bestDist = dist;
      const presence = computePresence(progress, from, to);
      best = { index: i, section: s, localProgress, presence };
    }
  }
  return best;
}

function computePresence(progress: number, from: number, to: number): number {
  if (progress < from - FADE || progress > to + FADE) return 0;
  if (progress < from) return clamp01((progress - (from - FADE)) / FADE);
  if (progress > to) return clamp01(1 - (progress - to) / FADE);
  return 1;
}

function clamp01(x: number) {
  return Math.min(1, Math.max(0, x));
}
