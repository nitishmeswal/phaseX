"use client";
import * as React from "react";
import * as THREE from "three";
import { Line } from "@react-three/drei";
import type { BrushStroke } from "../types";
import { getBrush } from "../brushes";

export function BrushStrokes({ strokes }: { strokes: BrushStroke[] }) {
  if (!strokes || strokes.length === 0) return null;
  return (
    <>
      {strokes.map((s) => {
        if (s.points3D.length < 2) return null;
        const points = s.points3D.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
        const color = s.color ?? getBrush(s.brush).color;
        return (
          <Line
            key={s.id}
            points={points}
            color={color}
            lineWidth={2}
            transparent
            opacity={0.85}
            toneMapped={false}
          />
        );
      })}
    </>
  );
}
