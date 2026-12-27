"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";

interface MagneticButtonProps {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost";
  className?: string;
  disabled?: boolean;
  ariaLabel?: string;
}

export function MagneticButton({
  children,
  href,
  onClick,
  variant = "primary",
  className = "",
  disabled = false,
  ariaLabel,
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, { stiffness: 280, damping: 22, mass: 0.45 });
  const springY = useSpring(y, { stiffness: 280, damping: 22, mass: 0.45 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || disabled) return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * 0.22);
    y.set(dy * 0.22);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  const baseStyles =
    "group relative inline-flex items-center justify-center gap-2.5 px-5 py-3 text-xs font-mono-hud uppercase tracking-[0.16em] transition-colors duration-200 select-none disabled:opacity-50 disabled:cursor-not-allowed";

  const variantStyles = {
    primary:
      "bg-[#70C8FF]/15 text-[#DCE7F5] border border-[#70C8FF]/55 hover:bg-[#70C8FF]/25 hover:border-[#70C8FF] hud-orbit-border rounded-full",
    secondary:
      "observatory-glass text-[#DCE7F5] hover:border-[#A78BFA]/60 hover:bg-[#10182A]/90 rounded-full",
    ghost:
      "text-[#91A1B8] hover:text-[#DCE7F5] border border-transparent hover:border-[#DCE7F5]/15 rounded-full",
  }[variant];

  const content = (
    <motion.div
      ref={ref}
      style={prefersReducedMotion ? undefined : { x: springX, y: springY }}
      onPointerMove={handlePointerMove}
      onPointerLeave={reset}
      whileTap={prefersReducedMotion || disabled ? undefined : { scale: 0.97 }}
      className="inline-block"
    >
      {href ? (
        <Link
          href={href}
          aria-label={ariaLabel}
          className={`${baseStyles} ${variantStyles} ${className}`}
        >
          {children}
        </Link>
      ) : (
        <button
          type="button"
          onClick={onClick}
          disabled={disabled}
          aria-label={ariaLabel}
          className={`${baseStyles} ${variantStyles} ${className}`}
        >
          {children}
        </button>
      )}
    </motion.div>
  );

  return content;
}
