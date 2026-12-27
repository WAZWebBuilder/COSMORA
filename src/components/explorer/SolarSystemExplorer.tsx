"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Info, Pause, Play, RotateCcw } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { CELESTIAL_BODIES } from "@/data/planets";
import { ObjectActionBar } from "@/components/observatory/ObjectActionBar";

const SolarSystemCanvas = dynamic(
  () =>
    import("@/scenes/solar-system/SolarSystemCanvas").then(
      (m) => m.SolarSystemCanvas
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#070B16]">
        <p className="rounded-full observatory-glass px-4 py-2 text-xs font-mono-hud uppercase tracking-[0.18em] text-[#70C8FF]">
          Loading 3D Solar System...
        </p>
      </div>
    ),
  }
);

export function SolarSystemExplorer() {
  const prefersReducedMotion = useReducedMotion();
  const [selectedId, setSelectedId] = useState<string>("earth");
  const [paused, setPaused] = useState<boolean>(Boolean(prefersReducedMotion));
  const [resetSignal, setResetSignal] = useState<number>(0);

  const selectedBody =
    selectedId === "overview"
      ? null
      : CELESTIAL_BODIES.find((b) => b.id === selectedId) ?? null;

  const handleReset = () => {
    setSelectedId("overview");
    setResetSignal((n) => n + 1);
  };

  return (
    <div className="relative min-h-[100svh] pt-20 pb-8 px-4 sm:px-6 flex flex-col gap-4 max-w-7xl mx-auto w-full">
      {/* Top Bar: Scale Notice + Scene Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-mono-hud uppercase tracking-[0.18em] text-[#70C8FF]">
            Interactive 3D Observatory
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#DCE7F5]">
            Solar System Explorer
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-pressed={paused}
            className="inline-flex items-center gap-2 rounded-full observatory-glass px-3.5 py-2 text-xs font-mono-hud uppercase tracking-[0.14em] text-[#DCE7F5] hover:border-[#70C8FF]/50 transition-colors cursor-pointer"
          >
            {paused ? (
              <>
                <Play className="h-3.5 w-3.5 text-[#70D6B0]" aria-hidden="true" />
                <span>Resume Orbits</span>
              </>
            ) : (
              <>
                <Pause className="h-3.5 w-3.5 text-[#F5C978]" aria-hidden="true" />
                <span>Pause Orbits</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 rounded-full observatory-glass px-3.5 py-2 text-xs font-mono-hud uppercase tracking-[0.14em] text-[#DCE7F5] hover:border-[#70C8FF]/50 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#70C8FF]" aria-hidden="true" />
            <span>Overview</span>
          </button>
        </div>
      </div>

      {/* Main Split: 3D Viewport + Inspector */}
      <div className="grid gap-4 lg:grid-cols-12 flex-1 min-h-[540px]">
        {/* 3D Canvas Stage */}
        <div className="lg:col-span-8 relative min-h-[380px] sm:min-h-[500px] rounded-2xl overflow-hidden border border-[#DCE7F5]/12 bg-[#070B16]">
          <SolarSystemCanvas
            bodies={CELESTIAL_BODIES}
            selectedId={selectedId}
            paused={paused}
            resetSignal={resetSignal}
            onSelect={(id) => setSelectedId(id)}
          />

          {/* Scale-inspired educational badge */}
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 sm:right-auto max-w-md rounded-xl bg-[#070B16]/80 border border-[#DCE7F5]/12 px-3 py-2 backdrop-blur-md flex items-start gap-2">
            <Info className="h-3.5 w-3.5 shrink-0 text-[#70C8FF] mt-0.5" aria-hidden="true" />
            <p className="text-[11px] text-[#91A1B8] leading-snug">
              Scale-inspired educational representation: planetary sizes,
              orbital distances, and speeds are compressed for interactive
              clarity.
            </p>
          </div>
        </div>

        {/* Accessible Selector + Inspector Panel */}
        <aside
          aria-label="Celestial Body Selector and Telemetry"
          className="lg:col-span-4 flex flex-col gap-4"
        >
          {/* Accessible Keyboard/Touch Selector */}
          <div className="rounded-2xl observatory-glass p-4">
            <p className="text-[11px] font-mono-hud uppercase tracking-[0.18em] text-[#91A1B8] mb-2.5">
              Select Celestial Body
            </p>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Celestial bodies">
              {CELESTIAL_BODIES.map((body) => {
                const active = selectedId === body.id;
                return (
                  <button
                    key={body.id}
                    type="button"
                    onClick={() => setSelectedId(body.id)}
                    aria-pressed={active}
                    className={`rounded-full px-3 py-1.5 text-xs font-mono-hud transition-colors cursor-pointer ${
                      active
                        ? "bg-[#70C8FF]/20 border border-[#70C8FF] text-[#DCE7F5]"
                        : "bg-[#070B16]/60 border border-[#DCE7F5]/12 text-[#91A1B8] hover:text-[#DCE7F5] hover:border-[#DCE7F5]/30"
                    }`}
                  >
                    {body.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Object Details */}
          <div className="flex-1 rounded-2xl observatory-glass p-5 flex flex-col justify-between gap-4">
            {selectedBody ? (
              <>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono-hud uppercase tracking-[0.18em] text-[#70C8FF]">
                      {selectedBody.designation}
                    </span>
                    <span className="rounded-full border border-[#DCE7F5]/15 px-2.5 py-0.5 text-[10px] font-mono-hud uppercase text-[#91A1B8]">
                      {selectedBody.category}
                    </span>
                  </div>

                  <h2 className="font-display text-2xl font-bold text-[#DCE7F5]">
                    {selectedBody.name}
                  </h2>

                  <p className="text-sm text-[#91A1B8] leading-relaxed">
                    {selectedBody.summary}
                  </p>

                  <dl className="grid grid-cols-2 gap-2.5 pt-2">
                    {selectedBody.keyFacts.slice(0, 4).map((fact) => (
                      <div
                        key={fact.label}
                        className="rounded-xl bg-[#070B16]/65 border border-[#DCE7F5]/10 p-2.5"
                      >
                        <dt className="text-[10px] font-mono-hud uppercase tracking-[0.12em] text-[#91A1B8]">
                          {fact.label}
                        </dt>
                        <dd className="mt-1 text-xs font-mono-hud font-medium text-[#DCE7F5]">
                          {fact.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="space-y-3 pt-2">
                  <ObjectActionBar
                    objectType={selectedBody.category === "star" ? "star" : "planet"}
                    objectSlug={selectedBody.slug}
                    compact
                  />
                  <Link
                    href={`/planets/${selectedBody.slug}`}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#70C8FF]/15 border border-[#70C8FF]/50 px-4 py-2.5 text-xs font-mono-hud uppercase tracking-[0.16em] text-[#DCE7F5] hover:bg-[#70C8FF]/25 transition-colors"
                  >
                    <span>Open Full Profile</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </>
            ) : (
              <div className="space-y-3">
                <p className="text-[11px] font-mono-hud uppercase tracking-[0.18em] text-[#70C8FF]">
                  System Overview
                </p>
                <h2 className="font-display text-2xl font-bold text-[#DCE7F5]">
                  Heliocentric View
                </h2>
                <p className="text-sm text-[#91A1B8] leading-relaxed">
                  Drag to orbit, scroll to zoom, or select any planet above or
                  directly in the 3D viewport to inspect its telemetry and
                  atmosphere.
                </p>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
