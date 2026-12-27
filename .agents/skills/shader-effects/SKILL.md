---
name: shader-effects
description: >-
  Write custom GLSL vertex and fragment shaders, holographic Fresnel materials,
  procedural noise displacements, and tuned post-processing pipelines in
  Three.js and React Three Fiber. Use this skill when creating holographic
  effects, liquid/energy surfaces, glitch/chromatic transitions, or custom
  ShaderMaterial components.
---

# Custom GLSL Shaders & Holographic Effects

Craft futuristic holographic, iridescent, and reactive surfaces in GLSL for Three.js and React Three Fiber.

## Holographic Fresnel Shader (`shaderMaterial`)

Combine view-dependent Fresnel rim lighting, animated scanlines, and chromatic color shifting using Drei's `shaderMaterial`.

```tsx
// src/shaders/hologramMaterial.ts
import { shaderMaterial } from "@react-three/drei";
import { extend } from "@react-three/fiber";
import * as THREE from "three";

export const HologramMaterial = shaderMaterial(
  {
    uTime: 0,
    uColor: new THREE.Color("#4df0ff"),
    uAccent: new THREE.Color("#ff4d00"),
    uMouse: new THREE.Vector2(0, 0),
    uScanlineDensity: 45.0,
    uGlitchStrength: 0.03,
  },
  /* glsl */ `
    uniform float uTime;
    uniform vec2 uMouse;
    uniform float uGlitchStrength;

    varying vec3 vPositionW;
    varying vec3 vNormalW;
    varying vec2 vUv;

    float hash(float n) {
      return fract(sin(n) * 43758.5453123);
    }

    void main() {
      vUv = uv;
      vec3 pos = position;

      // Subtle holographic horizontal glitch slice
      float glitchWave = sin(uTime * 3.0 + pos.y * 6.0);
      float glitchTrigger = smoothstep(0.92, 1.0, hash(floor(uTime * 12.0)));
      pos.x += glitchWave * glitchTrigger * uGlitchStrength;

      // Interactive pointer ripple
      float dist = length(uv - (uMouse * 0.5 + 0.5));
      pos += normal * sin(dist * 14.0 - uTime * 4.0) * 0.025 * smoothstep(0.6, 0.0, dist);

      vec4 worldPos = modelMatrix * vec4(pos, 1.0);
      vPositionW = worldPos.xyz;
      vNormalW = normalize(mat3(modelMatrix) * normal);

      gl_Position = projectionMatrix * viewMatrix * worldPos;
    }
  `,
  /* glsl */ `
    uniform float uTime;
    uniform vec3 uColor;
    uniform vec3 uAccent;
    uniform float uScanlineDensity;

    varying vec3 vPositionW;
    varying vec3 vNormalW;
    varying vec2 vUv;

    void main() {
      vec3 viewDir = normalize(cameraPosition - vPositionW);
      vec3 normal = normalize(vNormalW);

      // Fresnel rim glow
      float fresnel = pow(1.0 - abs(dot(viewDir, normal)), 2.6);

      // Moving scanlines
      float scan = sin(vPositionW.y * uScanlineDensity - uTime * 5.0) * 0.5 + 0.5;
      scan = smoothstep(0.2, 0.85, scan);

      // Iridescent mix between primary and accent
      vec3 holoColor = mix(uColor, uAccent, fresnel * 0.55 + scan * 0.15);
      float alpha = clamp(fresnel * 0.9 + scan * 0.22, 0.08, 0.95);

      gl_FragColor = vec4(holoColor * (1.1 + fresnel * 0.8), alpha);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `
);

extend({ HologramMaterial });
```

### Usage in R3F

```tsx
// Always set transparent, depthWrite={false}, and side={THREE.DoubleSide} for holograms
<mesh>
  <torusKnotGeometry args={[1, 0.32, 160, 32]} />
  {/* @ts-expect-error extended via Drei shaderMaterial */}
  <hologramMaterial
    ref={matRef}
    transparent
    depthWrite={false}
    blending={THREE.AdditiveBlending}
    side={THREE.DoubleSide}
  />
</mesh>
```

Update `matRef.current.uTime = state.clock.elapsedTime` and `matRef.current.uMouse.lerp(state.pointer, 0.1)` inside `useFrame`.

## Procedural Noise Displacement Pattern

For organic energy fields, liquid chrome, or terrain waves:
- Use 3D Simplex Noise (`snoise(vec3)`) in the vertex shader to displace `position + normal * noise`.
- Recompute approximate normals via finite differences or pass `vElevation` to the fragment shader for height-based color gradients.

## Post-Processing Without Washing Out the Scene

When using `@react-three/postprocessing`, keep `Bloom` selective so only HDR emissive/shader highlights glow:

```tsx
import { EffectComposer, Bloom, ChromaticAberration, Vignette } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import * as THREE from "three";

export function PostFX() {
  return (
    <EffectComposer multisampling={4}>
      <Bloom
        mipmapBlur
        luminanceThreshold={1.0}
        luminanceSmoothing={0.25}
        intensity={0.75}
      />
      <ChromaticAberration
        blendFunction={BlendFunction.NORMAL}
        offset={new THREE.Vector2(0.0008, 0.0008)}
      />
      <Vignette eskil={false} offset={0.2} darkness={0.65} />
    </EffectComposer>
  );
}
```

> **Critical**: Set `luminanceThreshold={1.0}` on `<Bloom>` and output HDR values (`> 1.0`) from emissive materials (`toneMapped={false}`) or custom shaders so regular UI/geometry stays razor-sharp.

## Verification

- Confirm `#include <tonemapping_fragment>` and `#include <colorspace_fragment>` are included at the end of custom fragment shaders so colors match the R3F pipeline.
- Verify zero GLSL compile warnings in the browser console.
- Confirm `transparent` + `depthWrite={false}` are set on additive/holographic shaders to prevent sorting artifacts.
