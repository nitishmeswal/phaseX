"use client";
import * as THREE from "three";

let _camera: THREE.Camera | null = null;
let _size: { w: number; h: number } | null = null;

export function setCameraSnapshot(camera: THREE.Camera, w: number, h: number) {
  _camera = camera;
  _size = { w, h };
}

export function getCameraSnapshot() {
  if (!_camera || !_size) return null;
  return { camera: _camera, size: _size };
}

export function unprojectToPlaneZ0(
  screenX: number,
  screenY: number,
  rectLeft: number,
  rectTop: number,
  rectWidth: number,
  rectHeight: number
): [number, number, number] | null {
  const snap = getCameraSnapshot();
  if (!snap) return null;
  const { camera } = snap;
  const x = ((screenX - rectLeft) / rectWidth) * 2 - 1;
  const y = -(((screenY - rectTop) / rectHeight) * 2 - 1);
  const ndc = new THREE.Vector3(x, y, 0.5);
  ndc.unproject(camera);
  const origin = new THREE.Vector3();
  camera.getWorldPosition(origin);
  const dir = ndc.sub(origin).normalize();
  if (Math.abs(dir.z) < 1e-5) return null;
  const t = -origin.z / dir.z;
  if (t <= 0) return null;
  const hit = origin.add(dir.multiplyScalar(t));
  return [hit.x, hit.y, 0];
}
