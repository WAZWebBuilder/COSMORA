"use client";

import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { FrontierObject, TargetRuntimeState } from "@/types/frontier";
import type { GeneratedRegion } from "@/lib/frontier/celestialCatalog";
import { RealisticPlanet } from "@/components/3d/RealisticPlanet";

const _rocketVec = new THREE.Vector3();
const _objVec = new THREE.Vector3();

function FrontierCelestialNode({
  obj,
  state,
  selected,
  paused,
  lowEffects,
  rocketPosRef,
  onSelect,
}: {
  obj: FrontierObject;
  state?: TargetRuntimeState;
  selected: boolean;
  paused: boolean;
  lowEffects: boolean;
  rocketPosRef: React.MutableRefObject<THREE.Vector3>;
  onSelect: (obj: FrontierObject) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const [isNear, setIsNear] = useState(true);

  const visualState = state?.visualState ?? "stable";
  const isCompleted = visualState === "completed";
  const isCharged = visualState === "charged" || visualState === "unstable";

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;

    if (!paused) {
      group.rotation.y += delta * (obj.category === "asteroid" ? 0.35 : 0.12);
    }

    _objVec.set(obj.position[0], obj.position[1], obj.position[2]);
    _rocketVec.copy(rocketPosRef.current);
    const dist = _objVec.distanceTo(_rocketVec);
    const nearNow = dist < 70;
    if (nearNow !== isNear) {
      setIsNear(nearNow);
    }
  });

  const renderBody = () => {
    if (isCompleted) {
      // Calm luminous aftermath field (non-graphic)
      return (
        <group>
          <mesh>
            <icosahedronGeometry args={[obj.radius * 0.45, 1]} />
            <meshBasicMaterial
              color={obj.accentColor}
              wireframe
              transparent
              opacity={0.55}
            />
          </mesh>
          {[0, 1, 2, 3].map((i) => {
            const angle = (i / 4) * Math.PI * 2;
            return (
              <mesh
                key={i}
                position={[
                  Math.cos(angle) * obj.radius * 0.9,
                  Math.sin(angle * 2) * 0.35,
                  Math.sin(angle) * obj.radius * 0.9,
                ]}
              >
                <octahedronGeometry args={[obj.radius * 0.18, 0]} />
                <meshBasicMaterial color={obj.accentColor} transparent opacity={0.85} />
              </mesh>
            );
          })}
        </group>
      );
    }

    // Reuse detailed COSMORA RealisticPlanet for close encounters
    if (obj.realisticSlug && isNear && !lowEffects) {
      return (
        <group>
          <RealisticPlanet
            slug={obj.realisticSlug}
            radius={obj.radius}
            paused={paused}
            segments={36}
          />
          {isCharged && (
            <mesh scale={1.08}>
              <sphereGeometry args={[obj.radius, 24, 24]} />
              <meshBasicMaterial
                color={visualState === "unstable" ? "#F5C978" : "#70C8FF"}
                wireframe
                transparent
                opacity={visualState === "unstable" ? 0.35 : 0.18}
              />
            </mesh>
          )}
        </group>
      );
    }

    if (obj.category === "crystal-formation") {
      return (
        <mesh>
          <octahedronGeometry args={[obj.radius, 0]} />
          <meshStandardMaterial
            color={obj.color}
            emissive={obj.accentColor}
            emissiveIntensity={isCharged ? 1.1 : 0.45}
            roughness={0.2}
            metalness={0.75}
          />
        </mesh>
      );
    }

    if (obj.category === "asteroid") {
      return (
        <mesh>
          <dodecahedronGeometry args={[obj.radius, 0]} />
          <meshStandardMaterial
            color={obj.color}
            emissive={isCharged ? "#70C8FF" : "#000000"}
            emissiveIntensity={isCharged ? 0.45 : 0}
            roughness={0.92}
            metalness={0.08}
          />
        </mesh>
      );
    }

    if (obj.category === "comet") {
      return (
        <group>
          <mesh>
            <sphereGeometry args={[obj.radius * 0.55, 16, 16]} />
            <meshStandardMaterial
              color={obj.color}
              emissive="#70C8FF"
              emissiveIntensity={0.65}
              roughness={0.4}
            />
          </mesh>
          <mesh position={[0, 0, obj.radius * 2.2]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[obj.radius * 0.65, obj.radius * 4.2, 16]} />
            <meshBasicMaterial
              color={obj.accentColor}
              transparent
              opacity={0.35}
            />
          </mesh>
        </group>
      );
    }

    if (obj.category === "nebula") {
      return (
        <group>
          <mesh>
            <sphereGeometry args={[obj.radius, 20, 20]} />
            <meshBasicMaterial
              color={obj.color}
              transparent
              opacity={isCharged ? 0.28 : 0.14}
              depthWrite={false}
            />
          </mesh>
          <mesh scale={0.65}>
            <sphereGeometry args={[obj.radius, 16, 16]} />
            <meshBasicMaterial
              color={obj.accentColor}
              transparent
              opacity={0.18}
              depthWrite={false}
            />
          </mesh>
        </group>
      );
    }

    // Distant LOD sphere
    return (
      <mesh>
        <sphereGeometry args={[obj.radius, 20, 20]} />
        <meshStandardMaterial
          color={obj.color}
          emissive={isCharged ? obj.accentColor : "#000000"}
          emissiveIntensity={isCharged ? 0.5 : 0}
          roughness={0.65}
        />
      </mesh>
    );
  };

  return (
    <group
      ref={groupRef}
      position={obj.position}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(obj);
      }}
    >
      {renderBody()}

      {(selected || hovered) && (
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[obj.radius * 1.28, obj.radius * 1.4, 36]} />
          <meshBasicMaterial
            color={selected ? "#70C8FF" : "#DCE7F5"}
            transparent
            opacity={selected ? 0.92 : 0.45}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
}

export function ProceduralRegionChunk({
  region,
  selectedObjectId,
  targetStates,
  paused,
  lowEffects,
  rocketPosRef,
  onSelectObject,
}: {
  region: GeneratedRegion;
  selectedObjectId: string | null;
  targetStates: Record<string, TargetRuntimeState>;
  paused: boolean;
  lowEffects: boolean;
  rocketPosRef: React.MutableRefObject<THREE.Vector3>;
  onSelectObject: (obj: FrontierObject) => void;
}) {
  return (
    <group>
      {region.objects.map((obj) => (
        <FrontierCelestialNode
          key={obj.id}
          obj={obj}
          state={targetStates[obj.id]}
          selected={selectedObjectId === obj.id}
          paused={paused}
          lowEffects={lowEffects}
          rocketPosRef={rocketPosRef}
          onSelect={onSelectObject}
        />
      ))}
    </group>
  );
}
