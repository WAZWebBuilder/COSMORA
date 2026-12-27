"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export interface ActivePulse {
  id: number;
  origin: [number, number, number];
  target: [number, number, number];
  color: string;
  startedAt: number;
}

const _pos = new THREE.Vector3();

export function CosmicPulseEffect({
  pulse,
  onComplete,
}: {
  pulse: ActivePulse;
  onComplete: (id: number) => void;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const doneRef = useRef(false);

  useFrame(() => {
    if (doneRef.current) return;
    const elapsed = (performance.now() - pulse.startedAt) / 480; // 480ms travel
    if (elapsed >= 1) {
      doneRef.current = true;
      onComplete(pulse.id);
      return;
    }

    if (ringRef.current) {
      _pos.set(
        THREE.MathUtils.lerp(pulse.origin[0], pulse.target[0], elapsed),
        THREE.MathUtils.lerp(pulse.origin[1], pulse.target[1], elapsed),
        THREE.MathUtils.lerp(pulse.origin[2], pulse.target[2], elapsed)
      );
      ringRef.current.position.copy(_pos);
      const scale = 0.6 + Math.sin(elapsed * Math.PI) * 1.9;
      ringRef.current.scale.setScalar(scale);
      ringRef.current.lookAt(pulse.target[0], pulse.target[1], pulse.target[2]);
    }
  });

  return (
    <mesh ref={ringRef} position={pulse.origin}>
      <torusGeometry args={[0.75, 0.09, 12, 32]} />
      <meshBasicMaterial color={pulse.color} transparent opacity={0.88} />
    </mesh>
  );
}
