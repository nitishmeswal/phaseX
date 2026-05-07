"use client";
import * as React from "react";
import { Environment } from "@react-three/drei";
import type { Lighting as LightingDef } from "../types";

const PRESETS = {
  studio: "studio",
  night: "night",
  sunset: "sunset",
  warehouse: "warehouse",
  dawn: "dawn",
  city: "city",
  park: "park",
} as const;

// Scale down the HDRI so the built-in primitives don't bleach when bloom is on.
const ENV_INTENSITY: Record<keyof typeof PRESETS, number> = {
  studio: 0.4,
  night: 0.3,
  sunset: 0.5,
  warehouse: 0.45,
  dawn: 0.5,
  city: 0.55,
  park: 0.5,
};

export function Lights({ def }: { def: LightingDef }) {
  return (
    <>
      <ambientLight intensity={def.ambient} />
      <directionalLight
        color={def.keyLight.color}
        intensity={def.keyLight.intensity}
        position={def.keyLight.position}
        castShadow
      />
      <Environment
        preset={PRESETS[def.preset]}
        background={false}
        environmentIntensity={ENV_INTENSITY[def.preset]}
      />
    </>
  );
}
