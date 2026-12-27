import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export const metadata: Metadata = {
  title: "About & Architecture — COSMORA",
  description:
    "How COSMORA works: interactive 3D observatory design, scale disclaimers, OpenRouter COSMO AI architecture, and accessibility.",
};

export default function AboutPage() {
  return (
    <main className="flex-1 mx-auto w-full max-w-4xl px-6 pt-28 pb-20 space-y-12">
      <header className="space-y-3">
        <p className="text-xs font-mono-hud uppercase tracking-[0.2em] text-[#70C8FF]">
          Observatory Documentation
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#DCE7F5]">
          About COSMORA
        </h1>
        <p className="text-base text-[#91A1B8] leading-relaxed">
          COSMORA is an interactive digital observatory designed to make solar
          system exploration tactile, legible, and scientifically grounded.
        </p>
      </header>

      <section className="space-y-6">
        <article className="rounded-2xl observatory-glass p-6 space-y-2.5">
          <h2 className="font-display text-xl font-bold text-[#DCE7F5]">
            Illustrative 3D Scale &amp; Orbits
          </h2>
          <p className="text-sm text-[#91A1B8] leading-relaxed">
            In reality, the Sun is over 100 times wider than Earth and Neptune
            orbits 30 times farther out than Earth. If rendered at literal 1:1
            scale, inner planets would be invisible specks. COSMORA&apos;s{" "}
            <Link href="/explorer" className="text-[#70C8FF] hover:underline">
              Solar System Explorer
            </Link>{" "}
            uses a compressed, scale-inspired educational layout so every world
            can be orbited, selected, and inspected comfortably.
          </p>
        </article>

        <article className="rounded-2xl observatory-glass p-6 space-y-2.5">
          <h2 className="font-display text-xl font-bold text-[#DCE7F5]">
            COSMO AI &amp; OpenRouter Security
          </h2>
          <p className="text-sm text-[#91A1B8] leading-relaxed">
            COSMO AI routes all conversation requests through a server-side
            endpoint (<code className="text-[#DCE7F5]">/api/chat</code>) to
            OpenRouter. Your API key and model selection remain strictly on the
            server via <code className="text-[#DCE7F5]">OPENROUTER_API_KEY</code>{" "}
            and <code className="text-[#DCE7F5]">OPENROUTER_MODEL</code>, never
            exposed in client bundles. When credentials are not configured,
            COSMO AI displays a setup notice and an offline curated FAQ.
          </p>
        </article>

        <article className="rounded-2xl observatory-glass p-6 space-y-2.5">
          <h2 className="font-display text-xl font-bold text-[#DCE7F5]">
            Accessibility &amp; Graceful Fallbacks
          </h2>
          <ul className="space-y-2 text-sm text-[#91A1B8] leading-relaxed list-disc pl-5">
            <li>
              Full keyboard selection for all celestial bodies in the Solar
              System Explorer without relying solely on 3D canvas clicking.
            </li>
            <li>
              Automatic <code className="text-[#DCE7F5]">prefers-reduced-motion</code>{" "}
              support that pauses orbital motion, disables magnetic offsets, and
              reduces transitions.
            </li>
            <li>
              2D fallback views whenever WebGL is unavailable or a WebGL
              context is lost.
            </li>
          </ul>
        </article>

        <article className="rounded-2xl observatory-glass p-6 space-y-2.5">
          <h2 className="font-display text-xl font-bold text-[#DCE7F5]">
            Planetary Texture Credits
          </h2>
          <p className="text-sm text-[#91A1B8] leading-relaxed">
            Equirectangular surface, cloud, lunar, and ring maps are sourced
            from{" "}
            <a
              href="https://www.solarsystemscope.com/textures/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#70C8FF] hover:underline"
            >
              Solar System Scope
            </a>{" "}
            (derived from NASA elevation and spacecraft imagery) under the{" "}
            <a
              href="https://creativecommons.org/licenses/by/4.0/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#70C8FF] hover:underline"
            >
              CC BY 4.0
            </a>{" "}
            license, and documented in <code className="text-[#DCE7F5]">ASSET_CREDITS.md</code>.
          </p>
        </article>
      </section>

      <div className="flex flex-wrap gap-4">
        <Link
          href="/explorer"
          className="inline-flex items-center gap-2 rounded-full bg-[#70C8FF]/15 border border-[#70C8FF]/50 px-5 py-2.5 text-xs font-mono-hud uppercase tracking-[0.16em] text-[#DCE7F5] hover:bg-[#70C8FF]/25 transition-colors"
        >
          <span>Launch Solar System Explorer</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </main>
  );
}
