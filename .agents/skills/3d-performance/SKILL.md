---
name: 3d-performance
description: >-
  Optimize Three.js, React Three Fiber, GLSL shaders, and DOM animations for
  sustained 60-120fps across desktop and mobile devices. Use this skill when
  auditing frame drops, instancing repeated geometry, compressing 3D assets,
  eliminating GC allocations in useFrame, or handling WebGL context loss.
---

# 3D Web Performance Optimization

Keep WebGL frame times under 8–16ms and memory footprints lean without sacrificing visual fidelity.

## Zero-Allocation `useFrame` Rule

Never instantiate `new THREE.Vector3()`, `new THREE.Matrix4()`, `new THREE.Quaternion()`, or `new THREE.Color()` inside `useFrame`. Hoist scratch objects to module scope or `useMemo`.

```tsx
// Good: zero GC pressure at 60-120fps
const _target = new THREE.Vector3();

useFrame((state, delta) => {
  if (!meshRef.current) return;
  _target.set(state.pointer.x * 0.5, state.pointer.y * 0.5, 0);
  meshRef.current.position.lerp(_target, 1 - Math.exp(-8 * delta));
});
```

## Instancing Repeated Geometry (`InstancedMesh`)

Replace hundreds of individual `<mesh>` components with a single `<instancedMesh>` to collapse draw calls from N to 1.

```tsx
// src/components/DataFieldInstances.tsx
import { useLayoutEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const COUNT = 600;
const _dummy = new THREE.Object3D();

export function DataFieldInstances() {
  const ref = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    for (let i = 0; i < COUNT; i++) {
      _dummy.position.set(
        (Math.random() - 0.5) * 18,
        (Math.random() - 0.5) * 12,
        (Math.random() - 0.5) * 10
      );
      _dummy.scale.setScalar(0.4 + Math.random() * 0.8);
      _dummy.updateMatrix();
      mesh.setMatrixAt(i, _dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.04;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, COUNT]} frustumCulled={false}>
      <octahedronGeometry args={[0.06, 0]} />
      <meshStandardMaterial color="#8ecae6" metalness={0.8} roughness={0.2} />
    </instancedMesh>
  );
}
```

## Adaptive DPR & `PerformanceMonitor`

Automatically scale down pixel ratio and disable heavy post-processing if frame times spike on lower-end GPUs.

```tsx
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { useState } from "react";

export function AdaptiveCanvas({ children }: { children: React.ReactNode }) {
  const [dpr, setDpr] = useState(1.5);
  const [highQuality, setHighQuality] = useState(true);

  return (
    <Canvas dpr={dpr} gl={{ antialias: true, powerPreference: "high-performance" }}>
      <PerformanceMonitor
        onIncline={() => {
          setDpr(2);
          setHighQuality(true);
        }}
        onDecline={() => {
          setDpr(1);
          setHighQuality(false);
        }}
      />
      {children}
    </Canvas>
  );
}
```

## Asset & Shader Optimization Checklist

1. **Geometry & Textures**:
   - Compress `.glb` models with **Draco** or **Meshopt** (`gltf-transform optimize`).
   - Use **KTX2 / Basis Universal** textures for GPU-compressed VRAM usage instead of large PNG/JPGs.
   - Keep hero triangle counts reasonable (< 100k tris) and bake ambient occlusion into textures where possible.
2. **Draw Calls & Materials**:
   - Target **< 50 draw calls** per frame. Share `material` and `geometry` instances across meshes.
   - Set `frames={1}` on Drei `<Environment>` and `resolution={256}` unless dynamic reflections are required.
   - Use `frameloop="demand"` for static/product-viewer scenes and call `invalidate()` on pointer/scroll events.
3. **Shaders & Post-Processing**:
   - Avoid `if` branching in fragment shaders; use `step()` / `smoothstep()` / `mix()`.
   - Limit `MeshTransmissionMaterial` `samples` to `4–6` and `resolution` to `256–512`.
4. **Memory Cleanup**:
   - Dispose manually created `BufferGeometry`, `Material`, `Texture`, and `WebGLRenderTarget` instances in `useEffect` cleanup.
5. **Graceful Degradation**:
   - Listen for `webglcontextlost` on the canvas element (`e.preventDefault()`) and render a clean static/CSS fallback if WebGL is unavailable.

## Verification

- Inspect renderer stats (`gl.info.render.calls` and `gl.info.memory.geometries`) to confirm draw calls stay low and do not grow over time.
- Profile a 10-second scroll & interaction pass in Chrome DevTools Performance tab to verify zero frame drops or GC sawtooth spikes.
