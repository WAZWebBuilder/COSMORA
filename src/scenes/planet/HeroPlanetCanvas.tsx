"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer, PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { useReducedMotion } from "motion/react";
import { StarfieldInstances } from "@/scenes/starfield/StarfieldInstances";
import { RealisticPlanet } from "@/components/3d/RealisticPlanet";
import { useWebGLSupport } from "@/hooks/useWebGLSupport";

const _targetScale = new THREE.Vector3(1, 1, 1);

function ObservatoryPlanet({ paused }: { paused: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    return () => {
      document.body.style.cursor = "auto";
    };
  }, []);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    if (!paused) {
      group.rotation.y += delta * 0.08;
      group.rotation.x = THREE.MathUtils.lerp(
        group.rotation.x,
        0.14 + state.pointer.y * 0.1,
        1 - Math.exp(-4 * delta)
      );
      group.rotation.z = THREE.MathUtils.lerp(
        group.rotation.z,
        -0.08 + state.pointer.x * 0.06,
        1 - Math.exp(-4 * delta)
      );
    }

    const s = hovered ? 1.03 : 1.0;
    _targetScale.set(s, s, s);
    group.scale.lerp(_targetScale, 1 - Math.exp(-7 * delta));
  });

  return (
    <Float speed={paused ? 0 : 1.0} rotationIntensity={0.08} floatIntensity={0.28}>
      <group
        ref={groupRef}
        position={[1.45, -0.05, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "grab";
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = "auto";
        }}
      >
        <RealisticPlanet
          slug="earth"
          radius={1.65}
          paused={paused}
          axialTiltDeg={23.44}
          showMoon
          segments={72}
        />
      </group>
    </Float>
  );
}

function HeroFallback2D() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden bg-[#070B16]"
    >
      <div className="absolute right-[8%] top-1/2 -translate-y-1/2 h-[340px] w-[340px] sm:h-[460px] sm:w-[460px] rounded-full bg-[radial-gradient(circle_at_35%_35%,#70C8FF_0%,#1c3f6e_42%,#070B16_78%)] opacity-80 shadow-[0_0_120px_rgba(112,200,255,0.22)]" />
      <div className="absolute right-[2%] top-1/2 -translate-y-1/2 h-[140px] w-[520px] -rotate-12 rounded-full border border-[#70C8FF]/25" />
    </div>
  );
}

export function HeroPlanetCanvas() {
  const prefersReducedMotion = useReducedMotion();
  const { supported, canRender3D, setContextLost } = useWebGLSupport();
  const [dpr, setDpr] = useState(1.5);
  const [ready, setReady] = useState(false);

  if (supported === false || !canRender3D) {
    return <HeroFallback2D />;
  }

  return (
    <div className="absolute inset-0">
      {!ready && (
        <div className="absolute inset-0 z-10 flex items-end justify-end p-8 pointer-events-none">
          <div className="rounded-full observatory-glass px-4 py-1.5 text-[11px] font-mono-hud uppercase tracking-[0.18em] text-[#70C8FF]">
            Calibrating Observatory Optics...
          </div>
        </div>
      )}

      <Canvas
        shadows
        dpr={dpr}
        camera={{ position: [0, 0.2, 6.4], fov: 40, near: 0.1, far: 120 }}
        gl={{ antialias: true, powerPreference: "high-performance", alpha: false }}
        onCreated={({ gl }) => {
          setReady(true);
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            setContextLost(true);
          });
        }}
      >
        <color attach="background" args={["#070B16"]} />
        <fog attach="fog" args={["#070B16", 14, 52]} />

        <PerformanceMonitor
          onIncline={() => setDpr(2)}
          onDecline={() => setDpr(1)}
        />

        <ambientLight intensity={0.14} />
        <directionalLight
          position={[7, 4, 5]}
          intensity={3.1}
          color="#fff7ea"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <directionalLight position={[-6, -2, -4]} intensity={0.65} color="#70C8FF" />

        <Environment resolution={128} frames={1}>
          <Lightformer
            form="rect"
            intensity={1.5}
            color="#70C8FF"
            scale={[8, 2, 1]}
            position={[4, 4, -4]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="ring"
            intensity={0.9}
            color="#A78BFA"
            scale={5}
            position={[-5, -2, 3]}
            target={[0, 0, 0]}
          />
        </Environment>

        <Suspense fallback={null}>
          <StarfieldInstances count={1200} radius={45} paused={Boolean(prefersReducedMotion)} />
          <ObservatoryPlanet paused={Boolean(prefersReducedMotion)} />
        </Suspense>
      </Canvas>
    </div>
  );
}
