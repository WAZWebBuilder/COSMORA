"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { CelestialBody, CelestialCategory } from "@/types/astronomy";

const FILTERS: { id: "all" | CelestialCategory; label: string }[] = [
  { id: "all", label: "All Bodies" },
  { id: "star", label: "Star" },
  { id: "terrestrial", label: "Terrestrial" },
  { id: "gas-giant", label: "Gas Giants" },
  { id: "ice-giant", label: "Ice Giants" },
];

export function PlanetsCatalog({ bodies }: { bodies: CelestialBody[] }) {
  const [filter, setFilter] = useState<"all" | CelestialCategory>("all");

  const visible =
    filter === "all" ? bodies : bodies.filter((b) => b.category === filter);

  return (
    <div className="space-y-8">
      {/* Category Filter */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter celestial bodies by category">
        {FILTERS.map((f) => {
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              aria-pressed={active}
              className={`rounded-full px-4 py-1.5 text-xs font-mono-hud uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                active
                  ? "bg-[#70C8FF]/20 border border-[#70C8FF] text-[#DCE7F5]"
                  : "observatory-glass text-[#91A1B8] hover:text-[#DCE7F5]"
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* Editorial Rows */}
      <div className="divide-y divide-[#DCE7F5]/10 border-y border-[#DCE7F5]/10">
        {visible.map((body) => (
          <Link
            key={body.id}
            href={`/planets/${body.slug}`}
            className="group grid gap-6 py-7 md:grid-cols-12 items-center hover:bg-white/[0.02] px-2 -mx-2 rounded-xl transition-colors"
          >
            <div className="md:col-span-4 flex items-center gap-4">
              <span
                aria-hidden="true"
                className="h-10 w-10 shrink-0 rounded-full border border-white/15 shadow-inner"
                style={{
                  background: `radial-gradient(circle at 32% 32%, ${body.visual.accentColor}, ${body.visual.color} 65%, #070B16 100%)`,
                }}
              />
              <div>
                <p className="text-[11px] font-mono-hud uppercase tracking-[0.18em] text-[#70C8FF]">
                  {body.designation}
                </p>
                <h2 className="font-display text-2xl font-bold text-[#DCE7F5] group-hover:text-[#70C8FF] transition-colors">
                  {body.name}
                </h2>
              </div>
            </div>

            <p className="md:col-span-5 text-sm text-[#91A1B8] leading-relaxed">
              {body.tagline}
            </p>

            <div className="md:col-span-3 flex items-center justify-between md:justify-end gap-4">
              <div className="text-left md:text-right">
                <p className="text-[10px] font-mono-hud uppercase tracking-[0.14em] text-[#91A1B8]">
                  {body.keyFacts[0]?.label}
                </p>
                <p className="text-xs font-mono-hud text-[#DCE7F5]">
                  {body.keyFacts[0]?.value}
                </p>
              </div>
              <ArrowUpRight className="h-4 w-4 text-[#91A1B8] group-hover:text-[#70C8FF] transition-colors" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
