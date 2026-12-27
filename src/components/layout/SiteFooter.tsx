import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="relative z-10 border-t border-[#DCE7F5]/10 bg-[#070B16]/90 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-6 py-12 grid gap-10 md:grid-cols-12">
        <div className="md:col-span-5 space-y-3">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-[#70C8FF]"
            />
            <span className="font-display text-sm font-bold tracking-[0.22em] uppercase text-[#DCE7F5]">
              COSMORA
            </span>
          </div>
          <p className="text-sm text-[#91A1B8] leading-relaxed max-w-sm">
            An interactive digital observatory for exploring our solar system,
            planetary science, and historic space missions.
          </p>
          <p className="text-xs font-mono-hud text-[#91A1B8]/80 leading-relaxed">
            Note: 3D planetary sizes, orbital radii, and speeds are scale-inspired
            educational representations, not literal astronomical scale.
          </p>
        </div>

        <div className="md:col-span-3 space-y-3">
          <h2 className="text-xs font-mono-hud uppercase tracking-[0.18em] text-[#70C8FF]">
            Observatory
          </h2>
          <ul className="space-y-2 text-sm text-[#91A1B8]">
            <li>
              <Link href="/explorer" className="hover:text-[#DCE7F5] transition-colors">
                Solar System Explorer
              </Link>
            </li>
            <li>
              <Link href="/planets" className="hover:text-[#DCE7F5] transition-colors">
                Planet &amp; Sun Profiles
              </Link>
            </li>
            <li>
              <Link href="/missions" className="hover:text-[#DCE7F5] transition-colors">
                Missions &amp; Discoveries
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-[#DCE7F5] transition-colors">
                About &amp; Accessibility
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-4 space-y-3">
          <h2 className="text-xs font-mono-hud uppercase tracking-[0.18em] text-[#A78BFA]">
            Authoritative Sources
          </h2>
          <ul className="space-y-2 text-sm text-[#91A1B8]">
            <li>
              <a
                href="https://science.nasa.gov/solar-system/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#DCE7F5] transition-colors underline decoration-[#DCE7F5]/20 underline-offset-4"
              >
                NASA Solar System Exploration
              </a>
            </li>
            <li>
              <a
                href="https://www.esa.int/Science_Exploration/Space_Science"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#DCE7F5] transition-colors underline decoration-[#DCE7F5]/20 underline-offset-4"
              >
                European Space Agency (ESA)
              </a>
            </li>
            <li>
              <a
                href="https://openrouter.ai/docs/quickstart"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#DCE7F5] transition-colors underline decoration-[#DCE7F5]/20 underline-offset-4"
              >
                OpenRouter API Documentation
              </a>
            </li>
          </ul>
          <p className="pt-2 text-xs text-[#91A1B8]/80">
            Keyboard navigation, reduced-motion, and 2D WebGL fallbacks supported.
          </p>
        </div>
      </div>
    </footer>
  );
}
