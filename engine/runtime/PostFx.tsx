"use client";
import * as React from "react";
import {
  EffectComposer,
  Bloom,
  ChromaticAberration,
  Vignette,
} from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import { Vector2 } from "three";
import type { PostFx as PostFxDef } from "../types";

export function PostFx({ def }: { def: PostFxDef | undefined }) {
  if (!def) return null;
  return (
    <EffectComposer>
      <>
        {def.bloom ? (
          <Bloom
            intensity={def.bloom.intensity}
            luminanceThreshold={def.bloom.threshold}
            luminanceSmoothing={def.bloom.radius}
            mipmapBlur
          />
        ) : null}
        {def.chromaticAberration ? (
          <ChromaticAberration
            offset={new Vector2(def.chromaticAberration, def.chromaticAberration)}
            blendFunction={BlendFunction.NORMAL}
            radialModulation={false}
            modulationOffset={0}
          />
        ) : null}
        {def.vignette ? (
          <Vignette eskil={false} offset={0.15} darkness={def.vignette} />
        ) : null}
      </>
    </EffectComposer>
  );
}
