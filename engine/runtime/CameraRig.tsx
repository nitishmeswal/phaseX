"use client";
import * as React from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useEngine } from "./store";
import { resolveCamera } from "./resolveState";

export function CameraRig() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const targetVec = React.useRef(new THREE.Vector3());

  useFrame(() => {
    const graph = useEngine.getState().sceneGraph;
    const progress = useEngine.getState().progress;
    const resolved = resolveCamera(
      {
        position: graph.camera.position,
        target: graph.camera.target,
        fov: graph.camera.fov,
      },
      graph.camera.scrollPath,
      progress
    );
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
