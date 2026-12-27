"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ArrowDown, ArrowUpRight, Compass, Rocket, Sparkles } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { useCosmoAssistant } from "@/components/layout/ObservatoryShell";
import { CELESTIAL_BODIES } from "@/data/planets";
import { SPACE_MISSIONS } from "@/data/missions";

const HeroPlanetCanvas = dynamic(
  () => import("@/scenes/planet/HeroPlanetCanvas").then((m) => m.HeroPlanetCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="absolute inset-0 bg-[#070B16] flex items-end justify-end p-8">
        <span className="rounded-full observatory-glass px-4 py-1.5 text-[11px] font-mono-hud uppercase tracking-[0.18em] text-[#70C8FF]">
          Initializing Deep-Space Canvas...
        </span>
      </div>
    ),
  }
);

export default function HomePage() {
  const { openAssistant } = useCosmoAssistant();
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const ctx = gsap.context(() => {
      gsap.from(".hero-stagger", {
        y: 22,
        opacity: 0,
        duration: 0.9,
        stagger: 0.09,
        ease: "power3.out",
        clearProps: "transform",
      });
    }, heroRef);
    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <main className="relative flex-1">
      {/* Launch Stage */}
      <section
        ref={heroRef}
        aria-label="COSMORA Launch Experience"
        className="relative min-h-[100svh] flex items-center overflow-hidden pt-24 pb-16 px-6"
      >
        <HeroPlanetCanvas />

        {/* Subtle Left Gradient Scrim for Editorial Contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070B16] via-[#070B16]/75 to-transparent"
        />

        <div className="relative z-10 mx-auto w-full max-w-6xl">
          <div className="max-w-2xl space-y-6">
            <p className="hero-stagger inline-flex items-center gap-2.5 rounded-full observatory-glass px-3.5 py-1.5 text-[11px] font-mono-hud uppercase tracking-[0.2em] text-[#70C8FF]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#70D6B0]" aria-hidden="true" />
              <span>Observatory Sector 01 // Sol System</span>
            </p>

            <h1 className="hero-stagger font-display text-[clamp(2.8rem,7.2vw,6.2rem)] font-extrabold leading-[0.94] tracking-[-0.03em] text-[#DCE7F5]">
              COSMORA
              <span className="block text-[clamp(1.35rem,3vw,2.35rem)] font-semibold tracking-[-0.01em] text-[#91A1B8] mt-3">
                An interactive digital observatory for exploring our solar system.
              </span>
            </h1>

            <p className="hero-stagger max-w-xl text-base sm:text-lg text-[#91A1B8] leading-relaxed">
              Navigate a real-time 3D solar system, study NASA and ESA planetary
              profiles, trace historic space missions, and converse with{" "}
              <span className="text-[#DCE7F5] font-medium">COSMO AI</span>.
            </p>

            <div className="hero-stagger flex flex-wrap items-center gap-4 pt-2">
              <MagneticButton href="/explorer" variant="primary">
                <Compass className="h-4 w-4 text-[#70C8FF]" aria-hidden="true" />
                <span>Begin Exploration</span>
              </MagneticButton>

              <MagneticButton href="/frontier" variant="secondary">
                <Rocket className="h-4 w-4 text-[#70D6B0]" aria-hidden="true" />
                <span>Launch Rocket</span>
              </MagneticButton>

              <MagneticButton onClick={openAssistant} variant="ghost">
                <Sparkles className="h-4 w-4 text-[#A78BFA]" aria-hidden="true" />
                <span>Meet COSMO AI</span>
              </MagneticButton>
            </div>
          </div>
        </div>

        {/* Unobtrusive Exploration Cue */}
        <a
          href="#observatory-brief"
          aria-label="Scroll to observatory overview"
          className="absolute bottom-6 left-6 z-10 inline-flex items-center gap-2 text-[11px] font-mono-hud uppercase tracking-[0.18em] text-[#91A1B8] hover:text-[#DCE7F5] transition-colors"
        >
          <ArrowDown className="h-3.5 w-3.5 text-[#70C8FF]" aria-hidden="true" />
          <span>Scroll to Telemetry</span>
        </a>
      </section>

      {/* Editorial Asymmetrical Overview */}
      <section
        id="observatory-brief"
        className="relative z-10 mx-auto max-w-6xl px-6 py-24 border-t border-[#DCE7F5]/10"
      >
        <div className="grid gap-12 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-mono-hud uppercase tracking-[0.2em] text-[#70C8FF]">
              Instrumentation &amp; Archive
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight text-[#DCE7F5]">
              Built like a spacecraft console, grounded in verified science.
            </h2>
            <p className="text-sm sm:text-base text-[#91A1B8] leading-relaxed">
              Every planetary profile and mission timeline in COSMORA is separated
              from presentation code and linked directly to authoritative NASA and
              ESA records.
            </p>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <Link
              href="/explorer"
              className="group block rounded-2xl observatory-glass p-6 hover:border-[#70C8FF]/45 transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-[11px] font-mono-hud uppercase tracking-[0.18em] text-[#70C8FF]">
                    01 / Interactive 3D Stage
                  </span>
                  <h3 className="mt-1.5 font-display text-xl font-bold text-[#DCE7F5]">
                    Solar System Explorer
                  </h3>
                  <p className="mt-1.5 text-sm text-[#91A1B8]">
                    Select the Sun or any of the {CELESTIAL_BODIES.length - 1}{" "}
                    planets via 3D raycasting or keyboard controls, inspect live
                    orbital HUD metrics, and reset camera framing at any time.
                  </p>
                </div>
                <ArrowUpRight className="h-5 w-5 shrink-0 text-[#91A1B8] group-hover:text-[#70C8FF] transition-colors" />
              </div>
            </Link>

            <div className="grid gap-4 sm:grid-cols-2">
              <Link
                href="/planets"
                className="group block rounded-2xl observatory-glass p-6 hover:border-[#A78BFA]/45 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-mono-hud uppercase tracking-[0.18em] text-[#A78BFA]">
                      02 / Dossiers
                    </span>
                    <h3 className="mt-1.5 font-display text-lg font-bold text-[#DCE7F5]">
                      {CELESTIAL_BODIES.length} Celestial Profiles
                    </h3>
                    <p className="mt-1.5 text-xs text-[#91A1B8] leading-relaxed">
                      Physical constants, atmospheric composition, and NASA source
                      citations.
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#91A1B8] group-hover:text-[#A78BFA]" />
                </div>
              </Link>

              <Link
                href="/missions"
                className="group block rounded-2xl observatory-glass p-6 hover:border-[#70D6B0]/45 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-mono-hud uppercase tracking-[0.18em] text-[#70D6B0]">
                      03 / Chronology
                    </span>
                    <h3 className="mt-1.5 font-display text-lg font-bold text-[#DCE7F5]">
                      {SPACE_MISSIONS.length} Space Missions
                    </h3>
                    <p className="mt-1.5 text-xs text-[#91A1B8] leading-relaxed">
                      From Voyager&apos;s Grand Tour to JWST and Europa Clipper,
                      with dated milestones.
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#91A1B8] group-hover:text-[#70D6B0]" />
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
