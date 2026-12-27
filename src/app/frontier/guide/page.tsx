import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export const metadata: Metadata = {
  title: "COSMIC FRONTIER Guide — COSMORA",
  description:
    "Flight controls, procedural sector rules, and fictional Cosmic Pulse arcade guide for COSMIC FRONTIER.",
};

export default function FrontierGuidePage() {
  return (
    <main className="flex-1 mx-auto w-full max-w-4xl px-6 pt-28 pb-20 space-y-10">
      <header className="space-y-3">
        <Link
          href="/frontier"
          className="inline-flex items-center gap-2 text-xs font-mono-hud uppercase tracking-[0.15em] text-[#91A1B8] hover:text-[#DCE7F5]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Cosmic Frontier</span>
        </Link>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#DCE7F5]">
          COSMIC FRONTIER Guide
        </h1>
        <p className="text-base text-[#91A1B8] leading-relaxed">
          COSMIC FRONTIER is an optional, non-realistic space-arcade exploration
          mode inside COSMORA. It runs independently from the educational Solar
          System Explorer.
        </p>
      </header>

      <section className="grid gap-6 sm:grid-cols-2">
        <article className="rounded-2xl observatory-glass p-6 space-y-3">
          <h2 className="font-display text-xl font-bold text-[#DCE7F5]">
            Desktop Controls
          </h2>
          <ul className="space-y-2 text-sm text-[#91A1B8]">
            <li>
              <code className="text-[#70C8FF]">W / S</code> or{" "}
              <code className="text-[#70C8FF]">↑ / ↓</code> — Forward / Reverse thrust
            </li>
            <li>
              <code className="text-[#70C8FF]">A / D</code> or{" "}
              <code className="text-[#70C8FF]">← / →</code> — Steer left / right
            </li>
            <li>
              <code className="text-[#70C8FF]">Space / Shift</code> — Ascend / Descend
            </li>
            <li>
              <code className="text-[#70C8FF]">B</code> — Thruster boost
            </li>
            <li>
              <code className="text-[#70C8FF]">F</code> — Emit Cosmic Pulse
            </li>
            <li>
              <code className="text-[#70C8FF]">R</code> — Reset to starting sector
            </li>
            <li>
              <code className="text-[#70C8FF]">Esc</code> — Pause / Resume
            </li>
          </ul>
        </article>

        <article className="rounded-2xl observatory-glass p-6 space-y-3">
          <h2 className="font-display text-xl font-bold text-[#DCE7F5]">
            Fictional Arcade Rules
          </h2>
          <ul className="space-y-2 text-sm text-[#91A1B8] leading-relaxed">
            <li>
              <strong>Procedural Sectors:</strong> Space is divided into
              deterministic seeded regions (Azure Reach, Crimson Drift, Violet
              Expanse, Emerald Veil, Golden Core, Silent Expanse, Crystal Nebula,
              Ancient Spiral).
            </li>
            <li>
              <strong>Cosmic Pulse:</strong> A stylized sci-fi energy wave that
              updates an object&apos;s abstract Celestial Integrity bar.
            </li>
            <li>
              <strong>Transformations:</strong> Reaching 0 integrity triggers a
              calm, non-graphic particle transformation event and awards arcade
              game points.
            </li>
          </ul>
        </article>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/frontier"
          className="inline-flex items-center gap-2 rounded-full bg-[#70C8FF]/20 border border-[#70C8FF]/60 px-5 py-2.5 text-xs font-mono-hud uppercase tracking-[0.15em] text-[#DCE7F5]"
        >
          <Compass className="h-4 w-4" />
          <span>Launch Flight</span>
        </Link>
        <Link
          href="/frontier/records"
          className="inline-flex items-center gap-2 rounded-full observatory-glass px-5 py-2.5 text-xs font-mono-hud uppercase tracking-[0.15em] text-[#DCE7F5]"
        >
          <span>View Flight Records</span>
        </Link>
      </div>
    </main>
  );
}
