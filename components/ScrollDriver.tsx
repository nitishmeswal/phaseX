"use client";
import * as React from "react";
import { useEngine } from "@/engine/runtime/store";

/**
 * A tall invisible spacer behind the fixed canvas. Translates window scroll
 * into engine progress (0..1) so timeline events scrub naturally.
 */
export function ScrollDriver({ heightVh = 400 }: { heightVh?: number }) {
  const setProgress = useEngine((s) => s.setProgress);

  React.useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max <= 0 ? 0 : window.scrollY / max;
      setProgress(p);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [setProgress]);

  return <div aria-hidden style={{ height: `${heightVh}vh` }} />;
}
