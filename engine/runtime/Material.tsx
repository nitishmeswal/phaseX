"use client";
import * as React from "react";
import * as THREE from "three";
import type { Material as MaterialDef } from "../types";

interface MaterialProps {
  def: MaterialDef;
  opacity?: number;
  emissiveIntensity?: number;
}

export const Material = React.forwardRef<THREE.Material, MaterialProps>(
  function Material({ def, opacity, emissiveIntensity }, ref) {
    const finalOpacity = opacity ?? def.opacity ?? 1;
    const transparent = finalOpacity < 1;
    const finalEmissiveIntensity = emissiveIntensity ?? def.emissiveIntensity ?? 0;

    const color = def.color ?? "#cfd6e4";
    const emissive = def.emissive ?? "#000000";

    switch (def.type) {
      case "chrome":
        return (
          <meshStandardMaterial
            ref={ref as React.Ref<THREE.MeshStandardMaterial>}
            color={color}
            metalness={def.metalness ?? 1}
            roughness={def.roughness ?? 0.18}
            emissive={emissive}
            emissiveIntensity={finalEmissiveIntensity}
            transparent={transparent}
            opacity={finalOpacity}
            wireframe={def.wireframe}
          />
        );
      case "glow":
        return (
          <meshStandardMaterial
            ref={ref as React.Ref<THREE.MeshStandardMaterial>}
            color={color}
            metalness={0}
            roughness={0.6}
            emissive={emissive || color}
            emissiveIntensity={Math.max(finalEmissiveIntensity, 1.4)}
            transparent
            opacity={finalOpacity}
            toneMapped={false}
          />
        );
      case "glass":
        return (
          <meshPhysicalMaterial
            ref={ref as React.Ref<THREE.MeshPhysicalMaterial>}
            color={color}
            metalness={0}
            roughness={def.roughness ?? 0.05}
            transmission={0.95}
            thickness={0.5}
            ior={1.4}
            transparent
            opacity={finalOpacity}
            emissive={emissive}
            emissiveIntensity={finalEmissiveIntensity}
          />
        );
      case "plasma":
        return (
          <meshStandardMaterial
            ref={ref as React.Ref<THREE.MeshStandardMaterial>}
            color={color}
            metalness={def.metalness ?? 0.4}
            roughness={def.roughness ?? 0.25}
            emissive={emissive || color}
            emissiveIntensity={Math.max(finalEmissiveIntensity, 1.0)}
            transparent={transparent}
            opacity={finalOpacity}
            toneMapped={false}
          />
        );
      case "matte":
        return (
          <meshStandardMaterial
            ref={ref as React.Ref<THREE.MeshStandardMaterial>}
            color={color}
            metalness={def.metalness ?? 0.1}
            roughness={def.roughness ?? 0.85}
            emissive={emissive}
            emissiveIntensity={finalEmissiveIntensity}
            transparent={transparent}
            opacity={finalOpacity}
            wireframe={def.wireframe}
            side={THREE.DoubleSide}
          />
        );
      case "wireframe":
        return (
          <meshBasicMaterial
            ref={ref as React.Ref<THREE.MeshBasicMaterial>}
            color={color}
            wireframe
            transparent={transparent}
            opacity={finalOpacity}
            toneMapped={false}
          />
        );
      case "obsidian":
        return (
          <meshPhysicalMaterial
            ref={ref as React.Ref<THREE.MeshPhysicalMaterial>}
            color={color || "#0c0c12"}
            metalness={1}
            roughness={0.05}
            clearcoat={1}
            clearcoatRoughness={0.08}
            emissive={emissive}
            emissiveIntensity={finalEmissiveIntensity}
            transparent={transparent}
            opacity={finalOpacity}
          />
        );
      case "hologram":
        return (
          <meshBasicMaterial
            ref={ref as React.Ref<THREE.MeshBasicMaterial>}
            color={color}
            transparent
            opacity={Math.min(finalOpacity, 0.55)}
            wireframe
            toneMapped={false}
          />
        );
      default:
        return (
          <meshStandardMaterial
            ref={ref as React.Ref<THREE.MeshStandardMaterial>}
            color={color}
            metalness={0.5}
            roughness={0.5}
            transparent={transparent}
            opacity={finalOpacity}
          />
        );
    }
  }
);
