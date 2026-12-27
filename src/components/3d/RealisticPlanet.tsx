"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import "@/shaders/atmosphereMaterial";

export type PlanetSlug =
  | "sun"
  | "mercury"
  | "venus"
  | "earth"
  | "mars"
  | "jupiter"
  | "saturn"
  | "uranus"
  | "neptune";

interface RealisticPlanetProps {
  slug: PlanetSlug;
  radius: number;
  paused?: boolean;
  axialTiltDeg?: number;
  showMoon?: boolean;
  segments?: number;
}

const TEXTURE_MAP: Record<PlanetSlug, string> = {
  sun: "/textures/planets/sun.jpg",
  mercury: "/textures/planets/mercury.jpg",
  venus: "/textures/planets/venus.jpg",
  earth: "/textures/planets/earth.jpg",
  mars: "/textures/planets/mars.jpg",
  jupiter: "/textures/planets/jupiter.jpg",
  saturn: "/textures/planets/saturn.jpg",
  uranus: "/textures/planets/uranus.jpg",
  neptune: "/textures/planets/neptune.jpg",
};

function createRadialRingGeometry(inner: number, outer: number, segments = 96) {
  const geo = new THREE.RingGeometry(inner, outer, segments);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const v3 = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v3.fromBufferAttribute(pos, i);
    const dist = v3.length();
    const u = (dist - inner) / Math.max(outer - inner, 0.0001);
    uv.setXY(i, u, 0.5);
  }
  uv.needsUpdate = true;
  return geo;
}

function EarthLayers({
  radius,
  paused,
  segments,
  showMoon,
}: {
  radius: number;
  paused: boolean;
  segments: number;
  showMoon: boolean;
}) {
  const [dayTex, nightTex, cloudsTex, moonTex] = useTexture(
    [
      "/textures/planets/earth.jpg",
      "/textures/planets/earth_night.jpg",
      "/textures/atmosphere/earth_clouds.jpg",
      "/textures/moons/moon.jpg",
    ],
    (textures) => {
      textures.forEach((t) => {
        t.colorSpace = THREE.SRGBColorSpace;
      });
    }
  );

  const cloudsRef = useRef<THREE.Mesh>(null);
  const moonGroupRef = useRef<THREE.Group>(null);
  const atmoRef = useRef<{ uTime: number } | null>(null);

  useFrame((state, delta) => {
    if (paused) return;
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += delta * 0.045;
    }
    if (moonGroupRef.current) {
      moonGroupRef.current.rotation.y += delta * 0.25;
    }
    if (atmoRef.current) {
      atmoRef.current.uTime = state.clock.elapsedTime;
    }
  });

  return (
    <>
      {/* Earth Surface */}
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[radius, segments, segments]} />
        <meshStandardMaterial
          map={dayTex}
          roughness={0.58}
          metalness={0.08}
          emissiveMap={nightTex}
          emissive="#ffcf87"
          emissiveIntensity={0.22}
        />
      </mesh>

      {/* Independent Cloud Layer */}
      <mesh ref={cloudsRef} scale={1.016}>
        <sphereGeometry args={[radius, segments, segments]} />
        <meshStandardMaterial
          map={cloudsTex}
          alphaMap={cloudsTex}
          transparent
          opacity={0.78}
          depthWrite={false}
          roughness={0.9}
        />
      </mesh>

      {/* Atmospheric Fresnel Limb */}
      <mesh scale={1.06}>
        <sphereGeometry args={[radius, segments, segments]} />
        {/* @ts-expect-error extended via Drei shaderMaterial */}
        <atmosphereShaderMaterial
          ref={atmoRef}
          uColor={new THREE.Color("#60a5fa")}
          uSecondaryColor={new THREE.Color("#70C8FF")}
          uIntensity={1.05}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Earth's Moon */}
      {showMoon && (
        <group ref={moonGroupRef}>
          <mesh position={[radius * 2.15, radius * 0.15, 0]} castShadow receiveShadow>
            <sphereGeometry args={[radius * 0.27, 32, 32]} />
            <meshStandardMaterial
              map={moonTex}
              bumpMap={moonTex}
              bumpScale={0.015}
              roughness={0.94}
              metalness={0.02}
            />
          </mesh>
        </group>
      )}
    </>
  );
}

function SaturnLayers({
  radius,
  segments,
}: {
  radius: number;
  segments: number;
}) {
  const [saturnTex, ringTex] = useTexture(
    ["/textures/planets/saturn.jpg", "/textures/planets/saturn_ring.png"],
    (textures) => {
      textures.forEach((t) => {
        t.colorSpace = THREE.SRGBColorSpace;
      });
    }
  );

  const ringGeo = useMemo(
    () => createRadialRingGeometry(radius * 1.28, radius * 2.32, 96),
    [radius]
  );

  useEffect(() => {
    return () => {
      ringGeo.dispose();
    };
  }, [ringGeo]);

  return (
    <>
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[radius, segments, segments]} />
        <meshStandardMaterial map={saturnTex} roughness={0.74} metalness={0.04} />
      </mesh>

      <mesh geometry={ringGeo} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          map={ringTex}
          transparent
          alphaTest={0.02}
          roughness={0.82}
          side={THREE.DoubleSide}
        />
      </mesh>
    </>
  );
}

export function RealisticPlanet({
  slug,
  radius,
  paused = false,
  axialTiltDeg = 0,
  showMoon = false,
  segments = 64,
}: RealisticPlanetProps) {
  const surfaceRef = useRef<THREE.Mesh>(null);
  const atmoRef = useRef<{ uTime: number } | null>(null);
  const texture = useTexture(TEXTURE_MAP[slug], (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
  });

  useFrame((state, delta) => {
    if (paused) return;
    if (surfaceRef.current) {
      const dir = slug === "venus" ? -1 : 1;
      surfaceRef.current.rotation.y += delta * 0.14 * dir;
    }
    if (atmoRef.current) {
      atmoRef.current.uTime = state.clock.elapsedTime;
    }
  });

  const tiltRad = THREE.MathUtils.degToRad(axialTiltDeg);

  if (slug === "earth") {
    return (
      <group rotation={[0, 0, tiltRad]}>
        <EarthLayers
          radius={radius}
          paused={paused}
          segments={segments}
          showMoon={showMoon}
        />
      </group>
    );
  }

  if (slug === "saturn") {
    return (
      <group rotation={[0, 0, tiltRad]}>
        <SaturnLayers radius={radius} segments={segments} />
      </group>
    );
  }

  if (slug === "sun") {
    return (
      <group rotation={[0, 0, tiltRad]}>
        <mesh ref={surfaceRef}>
          <sphereGeometry args={[radius, segments, segments]} />
          <meshStandardMaterial
            map={texture}
            emissiveMap={texture}
            emissive="#ffae42"
            emissiveIntensity={1.15}
            roughness={0.8}
          />
        </mesh>
        <mesh scale={1.08}>
          <sphereGeometry args={[radius, 48, 48]} />
          {/* @ts-expect-error extended via Drei shaderMaterial */}
          <atmosphereShaderMaterial
            ref={atmoRef}
            uColor={new THREE.Color("#ff8c3b")}
            uSecondaryColor={new THREE.Color("#ffd27d")}
            uIntensity={1.25}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.BackSide}
          />
        </mesh>
      </group>
    );
  }

  const isRocky = slug === "mercury" || slug === "mars";
  const hasHaze = slug === "venus" || slug === "mars" || slug === "uranus" || slug === "neptune" || slug === "jupiter";

  const hazeColor =
    slug === "venus"
      ? "#f3d59b"
      : slug === "mars"
      ? "#e07a5f"
      : slug === "uranus"
      ? "#7dd3fc"
      : slug === "neptune"
      ? "#4f7cff"
      : "#e9c496";

  return (
    <group rotation={[0, 0, tiltRad]}>
      <mesh ref={surfaceRef} castShadow receiveShadow>
        <sphereGeometry args={[radius, segments, segments]} />
        <meshStandardMaterial
          map={texture}
          bumpMap={isRocky ? texture : undefined}
          bumpScale={slug === "mercury" ? 0.032 : slug === "mars" ? 0.024 : 0}
          roughness={isRocky ? 0.9 : 0.72}
          metalness={0.03}
        />
      </mesh>

      {hasHaze && (
        <mesh scale={slug === "venus" ? 1.045 : 1.035}>
          <sphereGeometry args={[radius, 48, 48]} />
          {/* @ts-expect-error extended via Drei shaderMaterial */}
          <atmosphereShaderMaterial
            ref={atmoRef}
            uColor={new THREE.Color(hazeColor)}
            uSecondaryColor={new THREE.Color("#DCE7F5")}
            uIntensity={slug === "venus" ? 0.78 : 0.55}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.BackSide}
          />
        </mesh>
      )}

      {slug === "uranus" && (
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[radius * 1.32, radius * 1.56, 64]} />
          <meshBasicMaterial
            color="#bae6fd"
            transparent
            opacity={0.28}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
}
