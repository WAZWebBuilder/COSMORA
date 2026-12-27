import type { Metadata } from "next";
import { CELESTIAL_BODIES } from "@/data/planets";
import { PlanetsCatalog } from "@/components/planets/PlanetsCatalog";

export const metadata: Metadata = {
  title: "Planets & Sun Profiles — COSMORA",
  description:
    "Browse NASA-sourced planetary dossiers for the Sun and all eight planets in our solar system.",
};

export default function PlanetsPage() {
  return (
    <main className="flex-1 mx-auto w-full max-w-6xl px-6 pt-28 pb-20 space-y-10">
      <header className="max-w-2xl space-y-3">
        <p className="text-xs font-mono-hud uppercase tracking-[0.2em] text-[#70C8FF]">
          Celestial Dossiers // Sol System
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#DCE7F5]">
          Sun &amp; Planetary Profiles
        </h1>
        <p className="text-base text-[#91A1B8] leading-relaxed">
          Structured scientific profiles for the Sun and all eight planets,
          including physical constants, atmospheric composition, and source
          citations.
        </p>
      </header>

      <PlanetsCatalog bodies={CELESTIAL_BODIES} />
    </main>
  );
}
