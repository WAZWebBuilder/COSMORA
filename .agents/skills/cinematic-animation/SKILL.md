---
name: cinematic-animation
description: >-
  Choreograph cinematic web animations with GSAP, ScrollTrigger, Motion
  (Framer Motion), Lenis smooth scroll, and scroll-driven 3D camera rigs.
  Use this skill when building scroll-scrubbed 3D camera journeys, kinetic
  typography reveals, staggered UI entrances, or synchronized DOM-and-WebGL
  timelines.
---

# Cinematic Animation & Scroll Choreography

Synchronize GSAP timelines, Lenis inertial scrolling, Motion UI transitions, and Three.js camera paths into a unified, filmic experience.

## Lenis + GSAP ScrollTrigger Bridge

Connect Lenis to GSAP's ticker so DOM `ScrollTrigger` animations and WebGL camera interpolation share the exact same clock.

```tsx
// src/components/SmoothScrollProvider.tsx
"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
```

## Scroll-Scrubbed 3D Camera Rig (`CatmullRomCurve3`)

Drive a cinematic 3D camera along a spline curve using a mutable scroll progress ref—never React state.

```tsx
// src/components/CinematicCameraRig.tsx
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const lookAtTarget = new THREE.Vector3(0, 0, 0);
const desiredPos = new THREE.Vector3();

export function CinematicCameraRig() {
  const { camera } = useThree();
  const scrollProgress = useRef({ value: 0 });

  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.5, 7.5),
        new THREE.Vector3(3.2, 1.4, 4.5),
        new THREE.Vector3(-2.8, -0.4, 3.6),
        new THREE.Vector3(0, 2.2, 6.2),
      ]),
    []
  );

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(scrollProgress.current, {
        value: 1,
        ease: "none",
        scrollTrigger: {
          trigger: document.body,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.8,
        },
      });
    });
    return () => ctx.revert();
  }, []);

  useFrame((state, delta) => {
    const t = THREE.MathUtils.clamp(scrollProgress.current.value, 0, 1);
    curve.getPointAt(t, desiredPos);

    // Subtle pointer parallax layered onto spline position
    desiredPos.x += state.pointer.x * 0.25;
    desiredPos.y += state.pointer.y * 0.18;

    camera.position.lerp(desiredPos, 1 - Math.exp(-5 * delta));
    camera.lookAt(lookAtTarget);
  });

  return null;
}
```

## Kinetic Typography & GSAP Context

Always wrap GSAP DOM animations in `gsap.context()` inside `useEffect` for strict React 18/19 cleanup. Use masked line/word reveals with `power4.out` or `expo.out` easing—never linear or bouncy defaults.

```tsx
// Masked kinetic headline reveal
useEffect(() => {
  const ctx = gsap.context(() => {
    gsap.from(".hero-line", {
      yPercent: 115,
      opacity: 0,
      duration: 1.15,
      stagger: 0.09,
      ease: "expo.out",
      clearProps: "transform",
    });
  }, containerRef);

  return () => ctx.revert();
}, []);
```

## Motion (Framer Motion) for Stateful UI Choreography

Use `motion` for component mount/unmount (`AnimatePresence`), layout transitions (`layoutId`), and micro-interactions—while keeping scroll-scrubbed 3D work in GSAP + `useFrame`.

```tsx
import { motion } from "motion/react";

const CINEMATIC_EASE = [0.22, 1, 0.36, 1] as const;

export function TelemetryReveal({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{ duration: 0.75, delay, ease: CINEMATIC_EASE }}
    >
      {children}
    </motion.div>
  );
}
```

## Motion Discipline

- **Respect `prefers-reduced-motion`**: Disable camera parallax, Lenis smoothing, and large translations when `window.matchMedia("(prefers-reduced-motion: reduce)").matches` is true.
- **GPU-only properties**: Animate `transform`, `opacity`, `clip-path`, and `filter`—never `top`, `left`, `width`, or `height`.

## Verification

- Confirm `gsap.context().revert()` runs cleanly on route changes with zero orphaned `ScrollTrigger` instances.
- Verify camera motion remains silky at 60fps without jitter between Lenis and R3F `useFrame`.
