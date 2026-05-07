"use client";
import * as React from "react";

const STORAGE_KEY = "scene-engine.onboarding.v1.dismissed";

interface Step {
  title: string;
  body: string;
  hint?: string;
}

const STEPS: Step[] = [
  {
    title: "Welcome",
    body: "Scene Engine turns prompts and doodles into cinematic 3D web experiences. Five quick tips to get going.",
    hint: "Press → or click Next.",
  },
  {
    title: "Three modes",
    body: "View · Draw · Inspect. Top-left toggle. Start in View to watch the scene, then switch to Draw or Inspect to edit.",
    hint: "Try clicking each — they don't break anything.",
  },
  {
    title: "Prompt anything",
    body: "Top bar: type a scene idea (\"A floating orb of liquid metal that fragments as you scroll\"), hit Generate. The brain composes a scene.",
    hint: "Or use the built-in scenes on the right.",
  },
  {
    title: "Motion brushes",
    body: "Switch to Draw, pick a brush (Flow, Swirl, Glow, Morph…), and doodle on the canvas. Your stroke becomes choreography.",
    hint: "49 brushes across 6 categories. Captions sharpen intent.",
  },
  {
    title: "Inspect & tweak",
    body: "Switch to Inspect. Type a natural-language tweak (\"slower\", \"more glow\", \"chrome → plasma\") and Apply. Undo any time.",
    hint: "Drag the bottom scrubber or scroll the page to drive the timeline.",
  },
];

export function Onboarding() {
  const [open, setOpen] = React.useState<boolean>(false);
  const [step, setStep] = React.useState(0);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const dismissed = window.localStorage.getItem(STORAGE_KEY);
    if (!dismissed) {
      // Defer slightly so the canvas renders first.
      const t = window.setTimeout(() => setOpen(true), 600);
      return () => window.clearTimeout(t);
    }
  }, []);

  const dismiss = React.useCallback(() => {
    setOpen(false);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, "1");
    }
  }, []);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
      if (e.key === "ArrowRight") setStep((s) => Math.min(STEPS.length - 1, s + 1));
      if (e.key === "ArrowLeft") setStep((s) => Math.max(0, s - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, dismiss]);

  if (!open) {
    return (
      <button
        onClick={() => {
          setStep(0);
          setOpen(true);
        }}
        className="pointer-events-auto rounded-full border border-white/10 bg-ink-800/70 backdrop-blur-xl px-3 py-1.5 text-[11px] font-medium text-white/70 hover:bg-white/10 hover:text-white shadow-glow"
        title="How does this work?"
      >
        ? Tour
      </button>
    );
  }

  const s = STEPS[step];
  const isLast = step === STEPS.length - 1;

  return (
    <div className="pointer-events-auto w-[300px] rounded-2xl border border-white/10 bg-ink-800/90 backdrop-blur-2xl p-4 shadow-glow text-white animate-onboarding-in">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          {STEPS.map((_, i) => (
            <span
              key={i}
              className={
                i === step
                  ? "block h-1.5 w-5 rounded-full bg-glow-electric transition-all"
                  : i < step
                    ? "block h-1.5 w-3 rounded-full bg-white/40 transition-all"
                    : "block h-1.5 w-1.5 rounded-full bg-white/15 transition-all"
              }
            />
          ))}
        </div>
        <button
          onClick={dismiss}
          className="rounded-full p-1 text-white/40 hover:bg-white/10 hover:text-white"
          title="Dismiss"
          aria-label="Dismiss"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M2 2L10 10M10 2L2 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <div className="text-[10px] uppercase tracking-widest text-glow-electric/80 mb-1">
        {step + 1} / {STEPS.length}
      </div>
      <h3 className="text-sm font-bold text-white">{s.title}</h3>
      <p className="mt-1.5 text-[12px] leading-relaxed text-white/75">{s.body}</p>
      {s.hint ? (
        <p className="mt-2 text-[10px] italic text-white/40">{s.hint}</p>
      ) : null}

      <div className="mt-3 flex items-center justify-between">
        <button
          onClick={() => setStep((p) => Math.max(0, p - 1))}
          disabled={step === 0}
          className="rounded-md px-2 py-1 text-[11px] text-white/60 hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
        >
          ← Back
        </button>
        {isLast ? (
          <button
            onClick={dismiss}
            className="rounded-lg bg-glow-electric/90 px-3 py-1.5 text-[11px] font-bold text-black hover:bg-glow-electric"
          >
            Let&rsquo;s go ✨
          </button>
        ) : (
          <button
            onClick={() => setStep((p) => Math.min(STEPS.length - 1, p + 1))}
            className="rounded-lg bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-white/15"
          >
            Next →
          </button>
        )}
      </div>
    </div>
  );
}
