"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { RocketSkinId } from "@/types/frontier";

const SKIN_PALETTE: Record<
  RocketSkinId,
  { hull: string; trim: string; accent: string; engine: string }
> = {
  "observatory-white": {
    hull: "#DCE7F5",
    trim: "#1E293B",
    accent: "#70C8FF",
    engine: "#70C8FF",
  },
  "solar-gold": {
    hull: "#E9C46A",
    trim: "#26211A",
    accent: "#FF9F43",
    engine: "#FFD27D",
  },
  "nebula-violet": {
    hull: "#C4B5FD",
    trim: "#1B1630",
    accent: "#A78BFA",
    engine: "#C084FC",
  },
};

export function ExplorationRocket({
  skin = "observatory-white",
  thrustIntensity = 0,
  paused = false,
}: {
  skin?: RocketSkinId;
  thrustIntensity?: number;
  paused?: boolean;
}) {
  const plumeRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const palette = SKIN_PALETTE[skin];

  useFrame((state) => {
    if (paused) return;
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 18) * 0.08;
    const scaleZ = Math.max(0.35, 0.55 + thrustIntensity * 1.15) * pulse;
    if (plumeRef.current) {
      plumeRef.current.scale.set(
        0.85 + thrustIntensity * 0.25,
        scaleZ,
        0.85 + thrustIntensity * 0.25
      );
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = state.clock.elapsedTime * 1.8;
    }
  });

  return (
    <group rotation={[Math.PI / 2, 0, 0]}>
      {/* Main Fuselage (nose points toward -Z in world space when rotated +90deg on X) */}
      <mesh castShadow>
        <cylinderGeometry args={[0.26, 0.36, 1.85, 24]} />
        <meshStandardMaterial
          color={palette.hull}
          roughness={0.32}
          metalness={0.45}
        />
      </mesh>

      {/* Forward Nose Cone */}
      <mesh position={[0, 1.28, 0]} castShadow>
        <coneGeometry args={[0.26, 0.72, 24]} />
        <meshStandardMaterial
          color={palette.trim}
          roughness={0.28}
          metalness={0.65}
        />
      </mesh>

      {/* Glowing Nose Beacon */}
      <mesh position={[0, 1.66, 0]}>
        <sphereGeometry args={[0.055, 16, 16]} />
        <meshBasicMaterial color={palette.accent} />
      </mesh>

      {/* Observatory Canopy Viewport */}
      <mesh position={[0, 0.52, 0.23]} scale={[1, 1.45, 0.55]}>
        <sphereGeometry args={[0.17, 20, 20]} />
        <meshStandardMaterial
          color={palette.accent}
          emissive={palette.accent}
          emissiveIntensity={0.75}
          roughness={0.12}
          metalness={0.85}
        />
      </mesh>

      {/* Mid-Hull Accent Ring */}
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.325, 0.325, 0.12, 24]} />
        <meshBasicMaterial color={palette.accent} />
      </mesh>

      {/* Three Radial Stabilizer Fins */}
      {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((angle, i) => (
        <group key={i} rotation={[0, angle, 0]}>
          <mesh position={[0.38, -0.58, 0]} rotation={[0, 0, -0.22]} castShadow>
            <boxGeometry args={[0.34, 0.62, 0.05]} />
            <meshStandardMaterial
              color={palette.trim}
              roughness={0.4}
              metalness={0.55}
            />
          </mesh>
          <mesh position={[0.52, -0.6, 0]} rotation={[0, 0, -0.22]}>
            <boxGeometry args={[0.04, 0.54, 0.06]} />
            <meshBasicMaterial color={palette.accent} />
          </mesh>
        </group>
      ))}

      {/* Rear Propulsion Ring */}
      <mesh ref={ringRef} position={[0, -0.96, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.28, 0.035, 12, 32]} />
        <meshBasicMaterial color={palette.accent} />
      </mesh>

      {/* Stylized Arcade Engine Plume (nozzle glow) */}
      <mesh ref={plumeRef} position={[0, -1.32, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.2, 0.85, 16]} />
        <meshBasicMaterial
          color={palette.engine}
          transparent
          opacity={0.72}
        />
      </mesh>
    </group>
  );
}
