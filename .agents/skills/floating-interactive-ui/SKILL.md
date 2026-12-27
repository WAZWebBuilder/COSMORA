---
name: floating-interactive-ui
description: >-
  Design and implement futuristic floating buttons, magnetic HUD controls,
  holographic glass panels, custom cursor reticles, and advanced CSS effects
  layered over 3D scenes. Use this skill when building spatial UI overlays,
  floating action buttons, interactive 3D annotations, or high-craft CSS
  micro-interactions.
---

# Floating Interactive UI & Advanced CSS

Build tactile, futuristic floating UI that feels physically suspended in the 3D environment rather than pasted on top of it.

## Floating Magnetic Button (Motion + CSS)

Give primary actions subtle magnetic attraction toward the pointer, crisp chamfered/orbital geometry, and zero generic drop-shadows.

```tsx
// src/components/MagneticFloatingButton.tsx
"use client";

import { useRef } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

export function MagneticFloatingButton({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick?: () => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, { stiffness: 260, damping: 20, mass: 0.5 });
  const springY = useSpring(y, { stiffness: 260, damping: 20, mass: 0.5 });

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * 0.28);
    y.set(dy * 0.28);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={reset}
      style={{ x: springX, y: springY }}
      whileTap={{ scale: 0.95 }}
      className="hud-orbit-btn group relative inline-flex items-center gap-3 px-6 py-3.5 text-xs font-mono uppercase tracking-[0.2em] text-[#EAE6DF] backdrop-blur-xl transition-colors"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-[#FF4D00] transition-transform duration-300 group-hover:scale-150" />
      <span>{children}</span>
    </motion.button>
  );
}
```

## Advanced CSS: Chamfered HUDs & `@property` Animated Borders

Use CSS `@property`, `clip-path`, and `backdrop-filter` to craft sci-fi telemetry panels without heavy SVG or JS overhead.

```css
/* Rotating holographic border angle */
@property --hud-angle {
  syntax: "<angle>";
  initial-value: 0deg;
  inherits: false;
}

@keyframes hud-spin {
  to {
    --hud-angle: 360deg;
  }
}

.hud-orbit-btn {
  background: rgba(12, 14, 18, 0.68);
  clip-path: polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px);
  border: 1px solid rgba(255, 255, 255, 0.14);
}

.hud-orbit-btn::before {
  content: "";
  position: absolute;
  inset: -1px;
  padding: 1px;
  background: conic-gradient(
    from var(--hud-angle),
    transparent 0deg 280deg,
    rgba(255, 77, 0, 0.85) 330deg,
    transparent 360deg
  );
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  animation: hud-spin 5s linear infinite;
  pointer-events: none;
}
```

## Floating 3D Dock & Spatial Reticle Rules

1. **Floating Navigation Dock**: Anchor at `bottom-6 left-1/2 -translate-x-1/2` with `backdrop-blur-2xl`, `1px solid rgba(255,255,255,0.1)`, and active indicator using Motion `layoutId="dock-pill"`.
2. **3D Object Callouts**: When attaching labels to 3D vertices, use Drei `<Html occlude>` or project world coordinates into a fixed overlay so labels never blur during zoom.
3. **Custom Pointer Reticle**: Render only on `(hover: hover) and (pointer: fine)` devices; hide on touch screens and disable magnetic offsets when `prefers-reduced-motion: reduce` is active.
4. **Focus & Keyboard Parity**: Every floating button and 3D trigger must support `:focus-visible` rings (`outline: 1.5px solid #FF4D00; outline-offset: 4px`) and `aria-label` descriptions.

## Verification

- Test keyboard navigation (`Tab` / `Enter` / `Space`) across all floating controls.
- Verify `pointer-events-none` on decorative pseudo-elements (`::before`, `::after`) and reticle overlays so clicks always reach underlying buttons.
- Confirm `@property` animations degrade gracefully to a static border in unsupported environments.
