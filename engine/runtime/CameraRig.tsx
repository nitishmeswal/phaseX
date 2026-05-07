"use client";
import * as React from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useEngine } from "./store";
import { resolveCamera } from "./resolveState";
import { findActiveSection } from "./sections";

type Vec3 = [number, number, number];

function blend(a: Vec3, b: Vec3 | undefined, t: number): Vec3 {
  if (!b) return a;
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

export function CameraRig() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const targetVec = React.useRef(new THREE.Vector3());

  useFrame(() => {
    const graph = useEngine.getState().sceneGraph;
    const progress = useEngine.getState().progress;
    const base = resolveCamera(
      {
        position: graph.camera.position,
        target: graph.camera.target,
        fov: graph.camera.fov,
      },
      graph.camera.scrollPath,
      progress
    );

    // Layer per-section overrides on top of the base scrollPath, fading
    // in/out smoothly with the section's `presence`.
    let resolved = base;
    const active = findActiveSection(progress, graph.sections ?? []);
    if (active && active.section.cameraOverride && active.presence > 0) {
      const ov = active.section.cameraOverride;
      const t = active.presence;
      resolved = {
        position: blend(base.position, ov.position, t),
        target: blend(base.target, ov.target, t),
        fov:
          ov.fov !== undefined
            ? base.fov + (ov.fov - base.fov) * t
            : base.fov,
      };
    }

    camera.position.lerp(
      new THREE.Vector3(resolved.position[0], resolved.position[1], resolved.position[2]),
      0.08
    );
    targetVec.current.set(resolved.target[0], resolved.target[1], resolved.target[2]);
    camera.lookAt(targetVec.current);
    if (Math.abs(camera.fov - resolved.fov) > 0.01) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, resolved.fov, 0.1);
      camera.updateProjectionMatrix();
    }
  });

  return null;
}
