"use client";
import * as React from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { SceneObject, TimelineEvent } from "../types";
import { Geometry } from "./Geometry";
import { Material } from "./Material";
import { resolveState } from "./resolveState";
import { useEngine } from "./store";

interface Props {
  obj: SceneObject;
  events: TimelineEvent[];
}

export function SceneObjectView({ obj, events }: Props) {
  const groupRef = React.useRef<THREE.Group>(null);
  const sourceRef = React.useRef<THREE.Mesh>(null);
  const targetRef = React.useRef<THREE.Mesh>(null);
  const sourceMatRef = React.useRef<THREE.Material>(null);
  const targetMatRef = React.useRef<THREE.Material>(null);
  const seed = React.useMemo(() => Math.random() * 1000, []);

  const selectedId = useEngine((s) => s.selectedObjectId);
  const selectObject = useEngine((s) => s.selectObject);
  const hoverObject = useEngine((s) => s.hoverObject);

  const isSelected = selectedId === obj.id;

  useFrame((state) => {
    const group = groupRef.current;
    if (!group) return;
    const progress = useEngine.getState().progress;
    const resolved = resolveState(obj, events, progress);

    group.position.set(resolved.position[0], resolved.position[1], resolved.position[2]);
    group.rotation.set(resolved.rotation[0], resolved.rotation[1], resolved.rotation[2]);

    const t = state.clock.elapsedTime;
    let sx = resolved.scale[0];
    let sy = resolved.scale[1];
    let sz = resolved.scale[2];

    const alive = obj.alive;
    if (alive) {
      if (alive.breathe) {
        const b = 1 + Math.sin(t * 1.4 + seed) * alive.breathe;
        sx *= b;
        sy *= b;
        sz *= b;
      }
      if (alive.float) {
        group.position.y += Math.sin(t * 1.2 + seed) * alive.float * 0.25;
      }
      if (alive.hop) {
        const h = Math.abs(Math.sin(t * 2.2 + seed)) * alive.hop;
        group.position.y += h;
        if (alive.wobble) {
          const stretch = 1 + Math.sin(t * 4.4 + seed) * alive.wobble * 0.5;
          sy *= stretch;
          sx *= 1 / Math.sqrt(stretch);
          sz *= 1 / Math.sqrt(stretch);
        }
      }
      if (alive.spin) {
        group.rotation.x += alive.spin[0] * 0.016;
        group.rotation.y += alive.spin[1] * 0.016;
        group.rotation.z += alive.spin[2] * 0.016;
      }
      if (alive.jitter) {
        group.position.x += (Math.sin(t * 24 + seed) - 0.5) * alive.jitter;
        group.position.z += (Math.cos(t * 27 + seed * 1.3) - 0.5) * alive.jitter;
      }
    }

    const selPulse = isSelected ? 1 + Math.sin(t * 4) * 0.04 : 1;
    group.scale.set(sx * selPulse, sy * selPulse, sz * selPulse);

    const morphActive = !!obj.morph;
    const mp = resolved.morphProgress;

    const sourceOpacity = morphActive ? resolved.opacity * (1 - mp) : resolved.opacity;
    const targetOpacity = morphActive ? resolved.opacity * mp : 0;

    const baseEm =
      resolved.emissiveIntensity +
      (alive?.pulse ? Math.sin(t * 2.6 + seed) * alive.pulse * 0.5 + alive.pulse * 0.5 : 0);

    if (sourceMatRef.current) {
      const m = sourceMatRef.current as unknown as {
        opacity: number;
        transparent: boolean;
        emissiveIntensity?: number;
      };
      m.opacity = sourceOpacity;
      m.transparent = sourceOpacity < 1;
      if ("emissiveIntensity" in m) m.emissiveIntensity = baseEm;
    }
    if (targetMatRef.current) {
      const m = targetMatRef.current as unknown as {
        opacity: number;
        transparent: boolean;
        emissiveIntensity?: number;
      };
      m.opacity = targetOpacity;
      m.transparent = true;
      if ("emissiveIntensity" in m) m.emissiveIntensity = baseEm + 0.6;
    }

    group.visible = resolved.visible && resolved.opacity > 0.001;
  });

  const handleClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    selectObject(obj.id);
  };

  return (
    <group
      ref={groupRef}
      onClick={handleClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        hoverObject(obj.id);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        hoverObject(null);
      }}
    >
      <mesh ref={sourceRef} castShadow receiveShadow>
        <Geometry name={obj.geometry} args={obj.geometryArgs} />
        <Material def={obj.material} ref={sourceMatRef} />
      </mesh>
      {obj.morph ? (
        <mesh ref={targetRef} castShadow receiveShadow>
          <Geometry name={obj.morph.targetGeometry} />
          <Material
            def={{
              ...obj.material,
              type: obj.material.type === "chrome" ? "glow" : obj.material.type,
              emissive: obj.material.emissive ?? "#7dd3fc",
              emissiveIntensity: 1.4,
            }}
            ref={targetMatRef}
          />
        </mesh>
      ) : null}
      {isSelected ? (
        <mesh>
          <boxGeometry args={[1.4, 1.4, 1.4]} />
          <meshBasicMaterial wireframe color="#7dd3fc" toneMapped={false} />
        </mesh>
      ) : null}
    </group>
  );
}
