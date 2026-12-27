"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { ExplorationRocket } from "@/components/3d/ExplorationRocket";
import { StarfieldInstances } from "@/scenes/starfield/StarfieldInstances";
import { ProceduralRegionChunk } from "@/scenes/frontier/ProceduralRegionChunk";
import { ActivePulse, CosmicPulseEffect } from "@/components/3d/CosmicPulseEffect";
import { generateRegionData, GeneratedRegion } from "@/lib/frontier/celestialCatalog";
import { getRegionCoords } from "@/lib/frontier/seededRandom";
import type { FlightInputState } from "@/hooks/useFlightControls";
import type {
  FrontierObject,
  RocketSkinId,
  TargetRuntimeState,
} from "@/types/frontier";
import { useWebGLSupport } from "@/hooks/useWebGLSupport";

const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _desiredCam = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();

function FrontierFlightDirector({
  inputRef,
  rocketPosRef,
  paused,
  skin,
  resetSignal,
  sensitivity,
  onTelemetry,
  onRegionChange,
}: {
  inputRef: React.MutableRefObject<FlightInputState>;
  rocketPosRef: React.MutableRefObject<THREE.Vector3>;
  paused: boolean;
  skin: RocketSkinId;
  resetSignal: number;
  sensitivity: number;
  onTelemetry: (speed: number, distanceDelta: number, pos: [number, number, number]) => void;
  onRegionChange: (coords: [number, number, number]) => void;
}) {
  const { camera } = useThree();
  const rocketGroupRef = useRef<THREE.Group>(null);
  const velocityRef = useRef(new THREE.Vector3());
  const yawRef = useRef(0);
  const pitchRef = useRef(0);
  const rollRef = useRef(0);
  const [thrust, setThrust] = useState(0);
  const lastRegionKeyRef = useRef("0,0,0");
  const telemetryAccumRef = useRef(0);
  const distAccumRef = useRef(0);

  useEffect(() => {
    rocketPosRef.current.set(0, 0, 0);
    velocityRef.current.set(0, 0, 0);
    yawRef.current = 0;
    pitchRef.current = 0;
    rollRef.current = 0;
    if (rocketGroupRef.current) {
      rocketGroupRef.current.position.set(0, 0, 0);
      rocketGroupRef.current.rotation.set(0, 0, 0);
    }
    camera.position.set(0, 2.8, 8.2);
    lastRegionKeyRef.current = "0,0,0";
    onRegionChange([0, 0, 0]);
  }, [resetSignal, camera, rocketPosRef, onRegionChange]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const rocket = rocketGroupRef.current;
    if (!rocket) return;

    if (!paused) {
      const inp = inputRef.current;
      const steerInput = (inp.left ? 1 : 0) - (inp.right ? 1 : 0) - inp.joyX;
      const forwardInput = (inp.forward ? 1 : 0) - (inp.backward ? 1 : 0) - inp.joyY;
      const verticalInput = (inp.up ? 1 : 0) - (inp.down ? 1 : 0);

      yawRef.current += steerInput * delta * 1.95 * sensitivity;
      const targetRoll = THREE.MathUtils.clamp(steerInput * 0.42, -0.45, 0.45);
      const targetPitch = THREE.MathUtils.clamp(verticalInput * 0.25, -0.3, 0.3);

      rollRef.current = THREE.MathUtils.lerp(rollRef.current, targetRoll, 1 - Math.exp(-8 * delta));
      pitchRef.current = THREE.MathUtils.lerp(pitchRef.current, targetPitch, 1 - Math.exp(-8 * delta));

      rocket.rotation.set(pitchRef.current, yawRef.current, rollRef.current, "YXZ");

      _forward.set(0, 0, -1).applyAxisAngle(_up, yawRef.current);
      _right.set(1, 0, 0).applyAxisAngle(_up, yawRef.current);

      const accel = (inp.boost ? 44 : 26) * delta;
      velocityRef.current.addScaledVector(_forward, forwardInput * accel);
      velocityRef.current.y += verticalInput * 18 * delta;

      // Gentle arcade space damping
      const damping = Math.exp(-2.6 * delta);
      velocityRef.current.multiplyScalar(damping);

      const maxSpeed = inp.boost ? 28 : 16;
      if (velocityRef.current.length() > maxSpeed) {
        velocityRef.current.setLength(maxSpeed);
      }

      const stepDist = velocityRef.current.length() * delta;
      rocket.position.addScaledVector(velocityRef.current, delta);
      rocketPosRef.current.copy(rocket.position);
      distAccumRef.current += stepDist;

      const currentThrust = THREE.MathUtils.clamp(
        Math.abs(forwardInput) + (inp.boost ? 0.5 : 0),
        0,
        1.5
      );
      telemetryAccumRef.current += delta;
      if (telemetryAccumRef.current >= 0.12) {
        telemetryAccumRef.current = 0;
        setThrust(currentThrust);
        onTelemetry(velocityRef.current.length(), distAccumRef.current, [
          rocket.position.x,
          rocket.position.y,
          rocket.position.z,
        ]);
        distAccumRef.current = 0;

        const [rx, ry, rz] = getRegionCoords(
          rocket.position.x,
          rocket.position.y,
          rocket.position.z
        );
        const key = `${rx},${ry},${rz}`;
        if (key !== lastRegionKeyRef.current) {
          lastRegionKeyRef.current = key;
          onRegionChange([rx, ry, rz]);
        }
      }
    }

    // Smooth third-person follow camera
    _forward.set(0, 0, -1).applyAxisAngle(_up, yawRef.current);
    _desiredCam
      .copy(rocket.position)
      .addScaledVector(_forward, -7.8)
      .add(new THREE.Vector3(0, 2.5, 0));

    camera.position.lerp(_desiredCam, 1 - Math.exp(-6.5 * delta));
    _lookTarget.copy(rocket.position).addScaledVector(_forward, 6);
    camera.lookAt(_lookTarget);
  });

  return (
    <group ref={rocketGroupRef}>
      <ExplorationRocket skin={skin} thrustIntensity={thrust} paused={paused} />
      <pointLight position={[0, 0.5, 2]} intensity={1.8} distance={14} color="#70C8FF" />
    </group>
  );
}

export function CosmicFrontierCanvas({
  inputRef,
  rocketPosRef,
  paused,
  lowEffects,
  skin,
  resetSignal,
  sensitivity,
  selectedObjectId,
  targetStates,
  activePulses,
  onCompletePulse,
  onSelectObject,
  onTelemetry,
  onRegionsStreamed,
}: {
  inputRef: React.MutableRefObject<FlightInputState>;
  rocketPosRef: React.MutableRefObject<THREE.Vector3>;
  paused: boolean;
  lowEffects: boolean;
  skin: RocketSkinId;
  resetSignal: number;
  sensitivity: number;
  selectedObjectId: string | null;
  targetStates: Record<string, TargetRuntimeState>;
  activePulses: ActivePulse[];
  onCompletePulse: (id: number) => void;
  onSelectObject: (obj: FrontierObject) => void;
  onTelemetry: (speed: number, distanceDelta: number, pos: [number, number, number]) => void;
  onRegionsStreamed: (current: GeneratedRegion, allActive: GeneratedRegion[]) => void;
}) {
  const { supported, canRender3D, setContextLost } = useWebGLSupport();
  const [dpr, setDpr] = useState(1.5);
  const [regionCenter, setRegionCenter] = useState<[number, number, number]>([0, 0, 0]);

  const activeRegions = useMemo(() => {
    const [cx, cy, cz] = regionCenter;
    const list: GeneratedRegion[] = [];

    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        list.push(generateRegionData(cx + dx, cy, cz + dz));
      }
    }

    return list;
  }, [regionCenter]);

  const currentRegion = useMemo(() => {
    const key = `sector_${regionCenter[0]}_${regionCenter[1]}_${regionCenter[2]}`;
    return activeRegions.find((r) => r.seed === key) ?? activeRegions[0];
  }, [activeRegions, regionCenter]);

  useEffect(() => {
    if (currentRegion) {
      onRegionsStreamed(currentRegion, activeRegions);
    }
  }, [currentRegion, activeRegions, onRegionsStreamed]);

  if (supported === false || !canRender3D) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[#070B16] p-8 text-center">
        <p className="font-mono-hud text-xs uppercase tracking-[0.2em] text-[#F5C978]">
          2D Frontier Fallback Active
        </p>
        <p className="mt-2 max-w-md text-sm text-[#91A1B8]">
          WebGL 3D flight rendering is unavailable in this browser context. You
          can still inspect nearby sector discoveries, read the Flight Guide,
          or view your saved Frontier Records.
        </p>
      </div>
    );
  }

  const fogColor = currentRegion?.theme.fogColor ?? "#060D1E";

  return (
    <Canvas
      dpr={lowEffects ? 1 : dpr}
      camera={{ position: [0, 2.8, 8.2], fov: 55, near: 0.1, far: 260 }}
      gl={{ antialias: !lowEffects, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          setContextLost(true);
        });
      }}
    >
      <color attach="background" args={[fogColor]} />
      <fog attach="fog" args={[fogColor, 55, 190]} />

      <PerformanceMonitor onIncline={() => setDpr(2)} onDecline={() => setDpr(1)} />

      <ambientLight intensity={0.35} />
      <directionalLight position={[25, 35, 20]} intensity={2.0} color="#DCE7F5" />
      <directionalLight position={[-20, -10, -25]} intensity={0.75} color={currentRegion?.theme.primaryColor ?? "#70C8FF"} />

      <Suspense fallback={null}>
        <StarfieldInstances
          count={lowEffects ? 600 : 1500}
          radius={140}
          paused={paused}
        />

        <FrontierFlightDirector
          inputRef={inputRef}
          rocketPosRef={rocketPosRef}
          paused={paused}
          skin={skin}
          resetSignal={resetSignal}
          sensitivity={sensitivity}
          onTelemetry={onTelemetry}
          onRegionChange={setRegionCenter}
        />

        {activeRegions.map((region) => (
          <ProceduralRegionChunk
            key={region.seed}
            region={region}
            selectedObjectId={selectedObjectId}
            targetStates={targetStates}
            paused={paused}
            lowEffects={lowEffects}
            rocketPosRef={rocketPosRef}
            onSelectObject={onSelectObject}
          />
        ))}

        {activePulses.map((pulse) => (
          <CosmicPulseEffect
            key={pulse.id}
            pulse={pulse}
            onComplete={onCompletePulse}
          />
        ))}
      </Suspense>
    </Canvas>
  );
}
