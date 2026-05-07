"use client";
import * as React from "react";
import type { SceneObject } from "../types";

type GeoName = SceneObject["geometry"];

export function Geometry({
  name,
  args,
}: {
  name: GeoName;
  args?: number[];
}) {
  switch (name) {
    case "box":
      return <boxGeometry args={(args ?? [1, 1, 1]) as [number, number, number]} />;
    case "sphere":
      return (
        <sphereGeometry args={(args ?? [0.7, 48, 48]) as [number, number, number]} />
      );
    case "torus":
      return (
        <torusGeometry args={(args ?? [0.7, 0.22, 24, 96]) as [number, number, number, number]} />
      );
    case "torusKnot":
      return (
        <torusKnotGeometry
          args={(args ?? [0.6, 0.18, 128, 32]) as [number, number, number, number]}
        />
      );
    case "icosahedron":
      return <icosahedronGeometry args={(args ?? [0.85, 1]) as [number, number]} />;
    case "octahedron":
      return <octahedronGeometry args={(args ?? [0.85, 0]) as [number, number]} />;
    case "tetrahedron":
      return <tetrahedronGeometry args={(args ?? [0.95, 0]) as [number, number]} />;
    case "dodecahedron":
      return <dodecahedronGeometry args={(args ?? [0.85, 0]) as [number, number]} />;
    case "plane":
      return <planeGeometry args={(args ?? [2, 2, 1, 1]) as [number, number, number, number]} />;
    case "cylinder":
      return (
        <cylinderGeometry
          args={(args ?? [0.5, 0.5, 1.2, 48]) as [number, number, number, number]}
        />
      );
    case "cone":
      return <coneGeometry args={(args ?? [0.6, 1.2, 48]) as [number, number, number]} />;
    case "capsule":
      return (
        <capsuleGeometry args={(args ?? [0.4, 0.8, 8, 24]) as [number, number, number, number]} />
      );
    case "ring":
      return <ringGeometry args={(args ?? [0.6, 1.0, 64]) as [number, number, number]} />;
    default:
      return <boxGeometry args={[1, 1, 1]} />;
  }
}
