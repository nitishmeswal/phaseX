"use client";
import * as React from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useEngine } from "./store";
import { SceneObjectView } from "./SceneObjectView";
import { CameraRig } from "./CameraRig";
import { Lights } from "./Lights";
import { PostFx } from "./PostFx";
import { BrushStrokes } from "./BrushStrokes";
import { setCameraSnapshot } from "./cameraBridge";

function CameraExporter() {
  const { camera, size } = useThree();
  useFrame(() => setCameraSnapshot(camera, size.width, size.height));
  return null;
}

export function SceneRuntime() {
  const graph = useEngine((s) => s.sceneGraph);
  const selectObject = useEngine((s) => s.selectObject);

  const bgColor = graph.background.color;
  const fog = graph.fog;

  return (
    <Canvas
      camera={{
        position: graph.camera.position,
        fov: graph.camera.fov,
        near: 0.1,
        far: 100,
      }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      onPointerMissed={() => selectObject(null)}
      style={{ background: bgColor }}
    >
      <color attach="background" args={[bgColor]} />
      {fog ? (
        <fog attach="fog" args={[fog.color, fog.near, fog.far]} />
      ) : null}

      <CameraRig />
      <CameraExporter />
      <Lights def={graph.lighting} />

      <group>
        {graph.objects.map((obj) => (
          <SceneObjectView key={obj.id} obj={obj} events={graph.timeline} />
        ))}
      </group>

      <BrushStrokes strokes={graph.brushStrokes ?? []} />

      <PostFx def={graph.postFx} />
    </Canvas>
  );
}

// Kept for type-only usage; THREE import keeps tree-shaken bundle from purging
export type RuntimeThree = THREE.Object3D;
