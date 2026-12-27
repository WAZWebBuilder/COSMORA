"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Line, OrbitControls, PerformanceMonitor } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { CelestialBody } from "@/types/astronomy";
import { StarfieldInstances } from "@/scenes/starfield/StarfieldInstances";
import { PlanetSlug, RealisticPlanet } from "@/components/3d/RealisticPlanet";
import { useWebGLSupport } from "@/hooks/useWebGLSupport";

const _focusVec = new THREE.Vector3();
const _camOffset = new THREE.Vector3();

function OrbitRing({ radius, highlighted }: { radius: number; highlighted: boolean }) {
  const points = useMemo(() => {
    const pts: [number, number, number][] = [];
    const segments = 96;
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      pts.push([Math.cos(a) * radius, 0, Math.sin(a) * radius]);
    }
    return pts;
  }, [radius]);

  if (radius <= 0) return null;

  return (
    <Line
      points={points}
      color={highlighted ? "#70C8FF" : "#243554"}
      lineWidth={highlighted ? 1.5 : 0.8}
      transparent
      opacity={highlighted ? 0.85 : 0.5}
    />
  );
}

function PlanetNode({
  body,
  index,
  selectedId,
  paused,
  onSelect,
  positionsRef,
}: {
  body: CelestialBody;
  index: number;
  selectedId: string;
  paused: boolean;
  onSelect: (id: string) => void;
  positionsRef: React.MutableRefObject<Record<string, THREE.Vector3>>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const angleRef = useRef(index * 1.15);
  const isSelected = selectedId === body.id;

  useEffect(() => {
    if (!positionsRef.current[body.id]) {
      positionsRef.current[body.id] = new THREE.Vector3(body.visual.orbitRadius, 0, 0);
    }
  }, [body.id, body.visual.orbitRadius, positionsRef]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;

    if (!paused && body.visual.orbitRadius > 0) {
      angleRef.current += delta * body.visual.orbitSpeed * 0.45;
    }

    const x = Math.cos(angleRef.current) * body.visual.orbitRadius;
    const z = Math.sin(angleRef.current) * body.visual.orbitRadius;
    group.position.set(x, 0, z);

    if (!positionsRef.current[body.id]) {
      positionsRef.current[body.id] = new THREE.Vector3();
    }
    positionsRef.current[body.id].set(x, 0, z);
  });

  return (
    <>
      <OrbitRing radius={body.visual.orbitRadius} highlighted={isSelected || hovered} />
      <group
        ref={groupRef}
        position={[body.visual.orbitRadius, 0, 0]}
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
          onSelect(body.id);
        }}
      >
        <RealisticPlanet
          slug={body.slug as PlanetSlug}
          radius={body.visual.radius}
          paused={paused}
          axialTiltDeg={body.visual.axialTiltDeg}
          showMoon={body.slug === "earth"}
          segments={48}
        />

        {(isSelected || hovered) && (
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[body.visual.radius * 1.42, body.visual.radius * 1.54, 48]} />
            <meshBasicMaterial
              color={isSelected ? "#70C8FF" : "#DCE7F5"}
              transparent
              opacity={isSelected ? 0.9 : 0.45}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}
      </group>
    </>
  );
}

function CameraController({
  selectedBody,
  resetSignal,
  positionsRef,
}: {
  selectedBody: CelestialBody | null;
  resetSignal: number;
  positionsRef: React.MutableRefObject<Record<string, THREE.Vector3>>;
}) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const isTransitioning = useRef(false);

  useEffect(() => {
    isTransitioning.current = true;
  }, [selectedBody?.id, resetSignal]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls || !isTransitioning.current) return;

    if (selectedBody) {
      const targetPos = positionsRef.current[selectedBody.id] || _focusVec.set(0, 0, 0);
      controls.target.lerp(targetPos, 1 - Math.exp(-6 * delta));

      const dist = Math.max(selectedBody.visual.radius * 4.5, 3.4);
      _camOffset.set(targetPos.x + dist * 0.85, targetPos.y + dist * 0.55, targetPos.z + dist);
      camera.position.lerp(_camOffset, 1 - Math.exp(-4.5 * delta));

      if (camera.position.distanceTo(_camOffset) < 0.08) {
        isTransitioning.current = false;
      }
    } else {
      _focusVec.set(0, 0, 0);
      _camOffset.set(0, 14, 24);
      controls.target.lerp(_focusVec, 1 - Math.exp(-5 * delta));
      camera.position.lerp(_camOffset, 1 - Math.exp(-4 * delta));

      if (camera.position.distanceTo(_camOffset) < 0.12) {
        isTransitioning.current = false;
      }
    }
    controls.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.07}
      minDistance={2.2}
      maxDistance={48}
      maxPolarAngle={Math.PI * 0.82}
      onStart={() => {
        isTransitioning.current = false;
      }}
    />
  );
}

export function SolarSystemCanvas({
  bodies,
  selectedId,
  paused,
  resetSignal,
  onSelect,
}: {
  bodies: CelestialBody[];
  selectedId: string;
  paused: boolean;
  resetSignal: number;
  onSelect: (id: string) => void;
}) {
  const { supported, canRender3D, setContextLost } = useWebGLSupport();
  const [dpr, setDpr] = useState(1.5);
  const positionsRef = useRef<Record<string, THREE.Vector3>>({});

  const selectedBody = useMemo(
    () => (selectedId === "overview" ? null : bodies.find((b) => b.id === selectedId) ?? null),
    [bodies, selectedId]
  );

  useEffect(() => {
    return () => {
      document.body.style.cursor = "auto";
    };
  }, []);

  if (supported === false || !canRender3D) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[#070B16] p-8 text-center">
        <p className="font-mono-hud text-xs uppercase tracking-[0.2em] text-[#F5C978]">
          2D Observatory Fallback Active
        </p>
        <p className="mt-2 max-w-md text-sm text-[#91A1B8]">
          WebGL 3D rendering is unavailable in this browser context. Use the
          planet selector controls to inspect every celestial body in the solar
          system.
        </p>
      </div>
    );
  }

  return (
    <Canvas
      shadows
      dpr={dpr}
      camera={{ position: [0, 14, 24], fov: 45, near: 0.1, far: 160 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          setContextLost(true);
        });
      }}
    >
      <color attach="background" args={["#070B16"]} />
      <PerformanceMonitor onIncline={() => setDpr(2)} onDecline={() => setDpr(1)} />

      <ambientLight intensity={0.18} />
      <pointLight
        position={[0, 0, 0]}
        intensity={4.2}
        distance={90}
        decay={0.35}
        color="#fff4de"
        castShadow
      />

      <Suspense fallback={null}>
        <StarfieldInstances count={1400} radius={75} paused={paused} />
        {bodies.map((body, idx) => (
          <PlanetNode
            key={body.id}
            body={body}
            index={idx}
            selectedId={selectedId}
            paused={paused}
            onSelect={onSelect}
            positionsRef={positionsRef}
          />
        ))}
        <CameraController
          selectedBody={selectedBody}
          resetSignal={resetSignal}
          positionsRef={positionsRef}
        />
      </Suspense>
    </Canvas>
  );
}
