"use client";
import * as React from "react";
import { useEngine } from "@/engine/runtime/store";
import { findActiveSection } from "@/engine/runtime/sections";

/**
 * Cinematic hero copy overlay. Renders the active section's eyebrow /
 * title / body / CTA, fading in/out as scroll progress crosses section
 * boundaries. Pure visual layer — no interactivity, doesn't block clicks.
 */
export function SectionsHud() {
  const sections = useEngine((s) => s.sceneGraph.sections);
  const progress = useEngine((s) => s.progress);

  const active = findActiveSection(progress, sections ?? []);
  if (!active || !active.section.copy) return null;

  const { copy, accentColor } = active.section;
  if (!copy.eyebrow && !copy.title && !copy.body && !copy.cta) return null;

  const opacity = active.presence;
  const ty = (1 - active.presence) * 16;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-30 flex justify-center px-6">
      <div
        className="max-w-2xl text-center transition-all duration-300 ease-out"
        style={{
          opacity,
          transform: `translateY(${ty}px)`,
        }}
      >
        {copy.eyebrow ? (
          <div
            className="mb-2 text-[11px] font-semibold uppercase tracking-[0.32em]"
            style={{ color: accentColor ?? "#7dd3fc" }}
          >
            {copy.eyebrow}
          </div>
        ) : null}
        {copy.title ? (
          <div className="text-3xl md:text-5xl font-semibold leading-tight text-white drop-shadow-[0_2px_24px_rgba(0,0,0,0.6)]">
            {copy.title}
          </div>
        ) : null}
        {copy.body ? (
          <p className="mt-3 text-sm md:text-base text-white/70 max-w-xl mx-auto">
            {copy.body}
          </p>
        ) : null}
        {copy.cta ? (
          <div className="mt-4 text-[11px] uppercase tracking-[0.28em] text-white/60">
            {copy.cta}
          </div>
        ) : null}
      </div>
    </div>
  );
}
