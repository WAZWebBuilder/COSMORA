"use client";

import { Suspense, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, PerformanceMonitor } from "@react-three/drei";
import { useReducedMotion } from "motion/react";
import { PlanetSlug, RealisticPlanet } from "@/components/3d/RealisticPlanet";
import { useWebGLSupport } from "@/hooks/useWebGLSupport";

export function PlanetDetailCanvas({
  slug,
  axialTiltDeg,
  accentColor,
  color,
}: {
  slug: PlanetSlug;
  axialTiltDeg: number;
  accentColor: string;
  color: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const { supported, canRender3D, setContextLost } = useWebGLSupport();
  const [dpr, setDpr] = useState(1.5);

  if (supported === false || !canRender3D) {
    return (
      <div className="relative flex h-64 w-64 items-center justify-center">
        <div
          aria-hidden="true"
          className="h-48 w-48 rounded-full border border-white/15 shadow-[0_0_80px_rgba(112,200,255,0.18)]"
          style={{
            background: `radial-gradient(circle at 30% 30%, ${accentColor}, ${color} 62%, #070B16 100%)`,
          }}
        />
      </div>
    );
  }

  return (
    <div className="h-72 w-full sm:h-80 rounded-2xl overflow-hidden border border-[#DCE7F5]/12 bg-[#070B16]">
      <Canvas
        shadows
        dpr={dpr}
        camera={{ position: [0, 0.4, 4.4], fov: 38, near: 0.1, far: 50 }}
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
        <directionalLight position={[5, 3, 5]} intensity={3.0} color="#fff6e5" castShadow />
        <directionalLight position={[-5, -2, -4]} intensity={0.5} color="#70C8FF" />
        <Suspense fallback={null}>
          <RealisticPlanet
            slug={slug}
            radius={1.25}
            paused={Boolean(prefersReducedMotion)}
            axialTiltDeg={axialTiltDeg}
            showMoon={slug === "earth"}
            segments={64}
          />
        </Suspense>
        <OrbitControls enableZoom={false} enablePan={false} enableDamping />
      </Canvas>
    </div>
  );
}
