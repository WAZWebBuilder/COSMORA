---
name: 3d-web-experience
description: >-
  Architect and art-direct futuristic, immersive 3D websites using Three.js,
  React Three Fiber, GSAP, Motion, and editorial/technical typography. Use this
  skill when starting a new 3D web experience, planning spatial storytelling,
  designing a non-generic visual system, or coordinating WebGL scenes with
  scrollable DOM layers.
---

# 3D Web Experience Architecture & Art Direction

Build cohesive, high-craft 3D web experiences where WebGL scenes, kinetic typography, and spatial UI operate as a single instrument.

## Anti-Generic Design Rules

Never default to predictable AI-generated SaaS layouts. Enforce these constraints on every build:

1. **Reject cliché palettes**: Avoid generic purple-to-cyan gradients on `#0f172a` backgrounds, neon-bordered bento cards, and uniform glowing pills. Choose intentional palettes:
   - *Obsidian & Tungsten*: `#07080A` void, `#EAE6DF` warm bone, `#FF4D00` signal orange, `#1A1D24` graphite.
   - *Cryo Laboratory*: `#04070B` deep slate, `#D8E4EE` ice mist, `#7CF6D4` phosphor mint, `#111C26` glass tint.
   - *Brutalist Chrome*: `#0B0B0C` carbon, `#F4F4F0` stark off-white, `#C8FF00` acid lime, `#222226` brushed steel.
2. **Distinctive typography**: Never rely solely on Inter or system sans. Pair a high-character display face (e.g., *Syne*, *Space Grotesk*, *Clash Display*, *Cormorant Garamond*, or *Unbounded*) with a crisp technical monospace (*JetBrains Mono*, *IBM Plex Mono*, *Space Mono*) for coordinates, telemetry, and indices.
3. **Asymmetric & editorial pacing**: Use full-bleed 100vh chapters, off-grid typographic anchors, negative space, and deliberate contrast in scale (`clamp(3.2rem, 9vw, 9.5rem)` display vs `0.75rem` tracked uppercase mono metadata).
4. **Canvas-first spatial hierarchy**: The 3D scene is not a decorative widget inside a card—it is the spatial stage. Anchor DOM content in the margins or project it onto 3D focal points.

## Core Architecture: Fixed WebGL Stage + Scrollable DOM

Separate the persistent WebGL `<Canvas>` from the scrollable narrative DOM while syncing them through a shared store or refs (never React state at 60fps).

```tsx
// src/components/ExperienceShell.tsx
"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import { SceneDirector } from "./SceneDirector";

export function ExperienceShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen bg-[#07080A] text-[#EAE6DF] selection:bg-[#FF4D00] selection:text-black">
      {/* Persistent 3D Stage */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 0, 6], fov: 38, near: 0.1, far: 100 }}
          gl={{ antialias: true, powerPreference: "high-performance", alpha: false }}
        >
          <color attach="background" args={["#07080A"]} />
          <fog attach="fog" args={["#07080A", 8, 22]} />
          <Suspense fallback={null}>
            <SceneDirector />
          </Suspense>
        </Canvas>
      </div>

      {/* Scrollable Narrative & Interactive UI */}
      <main className="relative z-10">{children}</main>
    </div>
  );
}
```

> **Pointer Events Rule**: Keep the fixed canvas wrapper `pointer-events-none` when HTML overlays sit on top, or use `eventSource={document.body}` on `<Canvas>` so 3D objects still receive hover/click events without blocking DOM scroll and buttons.

## Unique Typography Patterns

Combine variable font weights, `mix-blend-mode`, and CSS `clamp()` for kinetic, editorial headlines that interact with the 3D scene behind them.

```css
/* Editorial + Technical HUD Typography */
.display-hero {
  font-family: var(--font-display), sans-serif;
  font-size: clamp(3rem, 8.5vw, 8.75rem);
  line-height: 0.9;
  letter-spacing: -0.04em;
  font-weight: 700;
  text-transform: uppercase;
  mix-blend-mode: difference;
}

.hud-telemetry {
  font-family: var(--font-mono), monospace;
  font-size: 0.72rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  font-variant-numeric: tabular-nums;
  opacity: 0.72;
}
```

## Spatial Storytelling Checklist

Before writing scene code, define a 4-beat narrative map:
1. **Beat 01 — Arrival (0%–20% scroll)**: Hero 3D centerpiece silhouetted by rim lighting, minimal mono telemetry, single primary CTA.
2. **Beat 02 — Deconstruction (20%–50% scroll)**: Camera orbits or dollies in; 3D object parts separate or reveal internal wireframe/shader layers synchronized with left-aligned copy.
3. **Beat 03 — Interaction (50%–80% scroll)**: User can hover/drag or switch modes on the 3D artifact; floating UI markers attach to key vertices.
4. **Beat 04 — Resolution (80%–100% scroll)**: Camera pulls back to a calm wide shot; clear conversion/contact action with magnetic floating controls.

## Verification

- Confirm the WebGL canvas fills `100vw × 100vh` without horizontal overflow (`overflow-x: clip`).
- Verify `pointer-events` allow both DOM button clicks and 3D raycasting (`eventSource`).
- Check typography contrast and `tabular-nums` alignment on all live telemetry counters.
