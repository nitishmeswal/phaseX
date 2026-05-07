"use client";
import * as React from "react";
import { useEngine } from "@/engine/runtime/store";
import { unprojectToPlaneZ0 } from "@/engine/runtime/cameraBridge";
import type { BrushKind } from "@/engine/types";
import { SceneGraphPatch } from "@/engine/types";
import { getBrush } from "@/engine/brushes";
import { executeLocalBrush, shouldHandleLocally } from "@/engine/runtime/localBrush";

interface Props {
  enabled: boolean;
  brush: BrushKind;
  bindToObject: string | null;
  caption: string;
  onApplied?: () => void;
}

export function DrawingOverlay({
  enabled,
  brush,
  bindToObject,
  caption,
  onApplied,
}: Props) {
  const overlayRef = React.useRef<HTMLDivElement>(null);
  const [isDrawing, setIsDrawing] = React.useState(false);
  const [points, setPoints] = React.useState<{ x: number; y: number }[]>([]);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const sceneGraph = useEngine((s) => s.sceneGraph);
  const applyPatch = useEngine((s) => s.applyPatch);
  const addBrushStroke = useEngine((s) => s.addBrushStroke);

  const brushDef = getBrush(brush);

  const onPointerDown = (e: React.PointerEvent) => {
    if (!enabled || submitting) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDrawing(true);
    setError(null);
    setPoints([{ x: e.clientX, y: e.clientY }]);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!enabled || !isDrawing) return;
    setPoints((pts) => {
      const last = pts[pts.length - 1];
      if (last && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 4) return pts;
      return [...pts, { x: e.clientX, y: e.clientY }];
    });
  };

  const onPointerUp = async (e: React.PointerEvent) => {
    if (!enabled || !isDrawing) return;
    setIsDrawing(false);
    e.currentTarget.releasePointerCapture(e.pointerId);
    if (points.length < 4) {
      setPoints([]);
      return;
    }

    const rect = overlayRef.current?.getBoundingClientRect();
    if (!rect) {
      setPoints([]);
      return;
    }
    const sampled = downsample(points, 12);
    const points3D: [number, number, number][] = [];
    for (const p of sampled) {
      const w = unprojectToPlaneZ0(p.x, p.y, rect.left, rect.top, rect.width, rect.height);
      if (w) points3D.push(w);
    }
    if (points3D.length < 2) {
      setError("Could not project stroke into 3D space");
      setPoints([]);
      return;
    }

    addBrushStroke({
      id: `stroke_${Date.now()}`,
      brush,
      points3D,
      caption: caption || undefined,
      bindToObject: bindToObject ?? undefined,
      color: brushDef.color,
    });

    // Try local-first execution before hitting the API. Most brushes are
    // pure math; only semantic brushes (vibe, morph) and any caption-driven
    // brushes go through Claude.
    if (shouldHandleLocally(brush, caption)) {
      const localPatch = executeLocalBrush({
        brush,
        points3D,
        caption: caption || undefined,
        bindToObject: bindToObject ?? null,
        scene: sceneGraph,
      });
      if (localPatch) {
        const validated = SceneGraphPatch.safeParse(localPatch);
        if (validated.success) {
          applyPatch(validated.data);
          onApplied?.();
          setPoints([]);
          return;
        }
      }
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/brush-to-patch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brush,
          points3D,
          caption: caption || undefined,
          bindToObject: bindToObject ?? undefined,
          existingObjects: sceneGraph.objects.map((o) => ({
            id: o.id,
            label: o.label,
            geometry: o.geometry,
            position: o.position,
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Brush failed");
      } else {
        const validated = SceneGraphPatch.safeParse(json.patch);
        if (!validated.success) {
          setError("Invalid patch from server");
        } else {
          applyPatch(validated.data);
          onApplied?.();
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setSubmitting(false);
      setPoints([]);
    }
  };

  if (!enabled) return null;

  return (
    <div
      ref={overlayRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className="absolute inset-0"
      style={{ touchAction: "none", cursor: "crosshair" }}
    >
      <svg className="absolute inset-0 w-full h-full pointer-events-none">
        {points.length > 1 ? (
          <polyline
            points={points.map((p) => {
              const r = overlayRef.current?.getBoundingClientRect();
              if (!r) return `${p.x},${p.y}`;
              return `${p.x - r.left},${p.y - r.top}`;
            }).join(" ")}
            fill="none"
            stroke={brushDef.color}
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.9}
            style={{ filter: `drop-shadow(0 0 8px ${brushDef.color})` }}
          />
        ) : null}
      </svg>
      {submitting ? (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 rounded-full border border-white/15 bg-ink-800/80 backdrop-blur-xl px-3 py-1 text-[11px] font-mono text-white/80">
          Translating stroke…
        </div>
      ) : null}
      {error ? (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 rounded-full border border-rose-400/30 bg-ink-800/80 backdrop-blur-xl px-3 py-1 text-[11px] font-mono text-rose-300">
          {error}
        </div>
      ) : null}
    </div>
  );
}

function downsample(
  pts: { x: number; y: number }[],
  target: number
): { x: number; y: number }[] {
  if (pts.length <= target) return pts;
  const step = (pts.length - 1) / (target - 1);
  const out: { x: number; y: number }[] = [];
  for (let i = 0; i < target; i++) {
    out.push(pts[Math.round(i * step)]);
  }
  return out;
}
