"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const _dummy = new THREE.Object3D();

export function StarfieldInstances({
  count = 1400,
  radius = 65,
  paused = false,
}: {
  count?: number;
  radius?: number;
  paused?: boolean;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const starData = useMemo(() => {
    const items: { x: number; y: number; z: number; scale: number }[] = [];
    for (let i = 0; i < count; i++) {
      // Deterministic-looking spherical distribution
      const u = ((i * 73856093) % 1000) / 1000;
      const v = ((i * 19349663) % 1000) / 1000;
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      const r = radius * (0.45 + 0.55 * (((i * 83492791) % 1000) / 1000));

      items.push({
        x: r * Math.sin(phi) * Math.cos(theta),
        y: r * Math.sin(phi) * Math.sin(theta),
        z: r * Math.cos(phi),
        scale: 0.35 + (((i * 2971) % 100) / 100) * 1.15,
      });
    }
    return items;
  }, [count, radius]);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    for (let i = 0; i < starData.length; i++) {
      const s = starData[i];
      _dummy.position.set(s.x, s.y, s.z);
      _dummy.scale.setScalar(s.scale);
      _dummy.updateMatrix();
      mesh.setMatrixAt(i, _dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [starData]);

  useFrame((_, delta) => {
    if (paused || !meshRef.current) return;
    meshRef.current.rotation.y += delta * 0.008;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      <octahedronGeometry args={[0.045, 0]} />
      <meshBasicMaterial color="#DCE7F5" transparent opacity={0.82} />
    </instancedMesh>
  );
}
