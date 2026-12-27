---
name: threejs-r3f-expert
description: >-
  Build production Three.js, React Three Fiber (R3F), and Drei 3D scenes with
  interactive 3D objects, custom lighting rigs, physically based materials,
  and clean lifecycle management. Use this skill when writing R3F components,
  loading GLTF models, configuring Drei helpers, or adding 3D pointer
  interactions.
---

# Three.js, React Three Fiber & Drei Engineering

Write deterministic, interactive, and visually grounded 3D scenes using Three.js, `@react-three/fiber`, and `@react-three/drei`.

## Lighting & Tone Mapping Rig

Never rely on flat `ambientLight` alone. Combine studio `Environment` lightformers with directional key/rim lights and ACES Filmic tone mapping.

```tsx
// src/components/StudioRig.tsx
import { Environment, Lightformer } from "@react-three/drei";

export function StudioRig() {
  return (
    <>
      <ambientLight intensity={0.18} />
      <directionalLight position={[5, 6, 4]} intensity={2.2} color="#fff5e6" castShadow />
      <directionalLight position={[-6, -2, -4]} intensity={1.4} color="#4ea8de" />

      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={3}
          color="#ffffff"
          scale={[8, 2, 1]}
          position={[0, 5, -4]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={2}
          color="#ff4d00"
          scale={4}
          position={[-5, 2, 2]}
          target={[0, 0, 0]}
        />
      </Environment>
    </>
  );
}
```

> **Note**: Set `frames={1}` on `<Environment>` when lightformers are static so the PMREM cube map bakes once instead of every frame.

## Interactive 3D Objects

Build tactile 3D artifacts with hover states, cursor feedback, spring-damped rotation, and glass/transmission materials.

```tsx
// src/components/InteractiveArtifact.tsx
import { useRef, useState } from "react";
import { useFrame, ThreeEvent } from "@react-three/fiber";
import { Float, MeshTransmissionMaterial, Html } from "@react-three/drei";
import * as THREE from "three";

export function InteractiveArtifact({ onSelect }: { onSelect?: () => void }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const [active, setActive] = useState(false);

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const targetScale = hovered ? 1.12 : 1.0;
    mesh.scale.lerp(
      new THREE.Vector3(targetScale, targetScale, targetScale),
      1 - Math.exp(-10 * delta)
    );
    mesh.rotation.y += delta * (active ? 1.1 : 0.35);
    mesh.rotation.x = THREE.MathUtils.lerp(
      mesh.rotation.x,
      state.pointer.y * 0.35,
      1 - Math.exp(-6 * delta)
    );
  });

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(true);
    document.body.style.cursor = "pointer";
  };

  const handlePointerOut = () => {
    setHovered(false);
    document.body.style.cursor = "auto";
  };

  return (
    <Float speed={1.8} rotationIntensity={0.4} floatIntensity={0.6}>
      <mesh
        ref={meshRef}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={(e) => {
          e.stopPropagation();
          setActive((prev) => !prev);
          onSelect?.();
        }}
      >
        <icosahedronGeometry args={[1.25, 2]} />
        <MeshTransmissionMaterial
          backside
          samples={6}
          thickness={0.65}
          chromaticAberration={0.08}
          anisotropy={0.3}
          distortion={0.25}
          distortionScale={0.4}
          temporalDistortion={0.1}
          roughness={0.08}
          ior={1.45}
        />

        {hovered && (
          <Html position={[1.4, 0.8, 0]} center distanceFactor={8}>
            <div className="px-3 py-1.5 rounded-full bg-black/80 border border-white/20 text-[11px] font-mono tracking-widest uppercase text-white whitespace-nowrap backdrop-blur-md">
              Click to {active ? "Stabilize" : "Overdrive"}
            </div>
          </Html>
        )}
      </mesh>
    </Float>
  );
}
```

*(For production loops, hoist `new THREE.Vector3()` outside `useFrame` to avoid per-frame allocations—see `3d-performance`.)*

## Loading & Configuring GLTF Models

Use `useGLTF` with Draco compression, traverse meshes once in `useMemo`/`useEffect` to enable shadows or swap materials, and preload assets at module scope.

```tsx
import { useGLTF } from "@react-three/drei";
import { useEffect } from "react";
import * as THREE from "three";

export function CyberCoreModel() {
  const { scene } = useGLTF("/models/cyber-core.glb");

  useEffect(() => {
    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  }, [scene]);

  return <primitive object={scene} scale={1.2} />;
}

useGLTF.preload("/models/cyber-core.glb");
```

## Key R3F & Drei Rules

- **Frame-rate independence**: Always multiply motion by `delta` or use exponential damping `1 - Math.exp(-lambda * delta)`.
- **No React `setState` in `useFrame`**: Mutate `ref.current` or shared mutable objects (`useRef`) inside `useFrame`.
- **Event bubbling**: Always call `e.stopPropagation()` on overlapping 3D meshes so only the front-most hit triggers.
- **Cursor cleanup**: Reset `document.body.style.cursor = "auto"` in `onPointerOut` and on unmount.

## Verification

- Confirm all `useFrame` callbacks use `delta` and trigger zero React re-renders.
- Verify interactive meshes respond to hover/click and reset cursor state cleanly on unmount.
- Check `<Canvas>` has `gl={{ toneMapping: THREE.ACESFilmicToneMapping }}` (R3F default) and crisp `dpr={[1, 2]}`.
