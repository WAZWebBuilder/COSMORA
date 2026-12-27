import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Compass, ExternalLink } from "lucide-react";
import { CELESTIAL_BODIES, getCelestialBodyBySlug } from "@/data/planets";
import { SPACE_MISSIONS } from "@/data/missions";
import { PlanetDetailCanvas } from "@/scenes/planet/PlanetDetailCanvas";
import { ObjectActionBar } from "@/components/observatory/ObjectActionBar";
import type { PlanetSlug } from "@/components/3d/RealisticPlanet";

export function generateStaticParams() {
  return CELESTIAL_BODIES.map((body) => ({ slug: body.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const body = getCelestialBodyBySlug(slug);
  if (!body) {
    return { title: "Celestial Body Not Found — COSMORA" };
  }
  return {
    title: `${body.name} Profile — COSMORA`,
    description: body.tagline,
  };
}

export default async function PlanetDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const body = getCelestialBodyBySlug(slug);
  if (!body) notFound();

  const relatedMissions = SPACE_MISSIONS.filter((m) =>
    body.relatedMissionIds.includes(m.id)
  );

  return (
    <main className="flex-1 mx-auto w-full max-w-6xl px-6 pt-28 pb-20 space-y-14">
      {/* Breadcrumb / Back Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/planets"
          className="inline-flex items-center gap-2 text-xs font-mono-hud uppercase tracking-[0.16em] text-[#91A1B8] hover:text-[#DCE7F5] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>All Celestial Profiles</span>
        </Link>

        <Link
          href="/explorer"
          className="inline-flex items-center gap-2 rounded-full observatory-glass px-4 py-2 text-xs font-mono-hud uppercase tracking-[0.16em] text-[#70C8FF] hover:border-[#70C8FF]/50 transition-colors"
        >
          <Compass className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Inspect in 3D Explorer</span>
        </Link>
      </div>

      {/* Hero Header */}
      <section className="grid gap-10 lg:grid-cols-12 items-center">
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-mono-hud uppercase tracking-[0.2em] text-[#70C8FF]">
              {body.designation}
            </span>
            <span className="rounded-full border border-[#DCE7F5]/15 px-3 py-0.5 text-[11px] font-mono-hud uppercase text-[#91A1B8]">
              {body.category}
            </span>
          </div>

          <h1 className="font-display text-5xl sm:text-6xl font-extrabold tracking-tight text-[#DCE7F5]">
            {body.name}
          </h1>

          <p className="text-lg text-[#DCE7F5]/90 leading-relaxed max-w-2xl">
            {body.tagline}
          </p>

          <p className="text-sm sm:text-base text-[#91A1B8] leading-relaxed max-w-2xl">
            {body.summary}
          </p>

          <ObjectActionBar
            objectType={body.category === "star" ? "star" : "planet"}
            objectSlug={body.slug}
          />
        </div>

        <div className="lg:col-span-4 flex justify-center">
          <PlanetDetailCanvas
            slug={body.slug as PlanetSlug}
            axialTiltDeg={body.visual.axialTiltDeg}
            accentColor={body.visual.accentColor}
            color={body.visual.color}
          />
        </div>
      </section>

      {/* Key Facts */}
      <section aria-label="Key scientific facts" className="space-y-4">
        <h2 className="text-xs font-mono-hud uppercase tracking-[0.2em] text-[#70C8FF]">
          Physical &amp; Orbital Constants
        </h2>
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {body.keyFacts.map((fact) => (
            <div key={fact.label} className="rounded-2xl observatory-glass p-5 space-y-1.5">
              <dt className="text-[11px] font-mono-hud uppercase tracking-[0.15em] text-[#91A1B8]">
                {fact.label}
              </dt>
              <dd className="font-display text-2xl font-bold text-[#DCE7F5]">
                {fact.value}
              </dd>
              {fact.context && (
                <p className="text-xs text-[#91A1B8]">{fact.context}</p>
              )}
            </div>
          ))}
        </dl>
      </section>

      {/* Atmosphere & Highlights */}
      <section className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6 rounded-2xl observatory-glass p-6 space-y-4">
          <h2 className="text-xs font-mono-hud uppercase tracking-[0.2em] text-[#A78BFA]">
            Atmosphere &amp; Composition
          </h2>
          <p className="text-sm text-[#91A1B8] leading-relaxed">
            {body.atmosphere.summary}
          </p>
          <ul className="space-y-2.5 pt-1">
            {body.atmosphere.composition.map((item) => (
              <li
                key={item.gas}
                className="flex items-center justify-between rounded-xl bg-[#070B16]/60 border border-[#DCE7F5]/10 px-4 py-2.5 text-sm"
              >
                <span className="text-[#DCE7F5]">{item.gas}</span>
                <span className="font-mono-hud text-xs text-[#70C8FF]">
                  {item.percentage}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-6 rounded-2xl observatory-glass p-6 space-y-4">
          <h2 className="text-xs font-mono-hud uppercase tracking-[0.2em] text-[#70D6B0]">
            Notable Observations
          </h2>
          <ul className="space-y-3">
            {body.highlights.map((note) => (
              <li key={note} className="flex items-start gap-3 text-sm text-[#DCE7F5]/90 leading-relaxed">
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#70D6B0]"
                />
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Related Missions */}
      {relatedMissions.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xs font-mono-hud uppercase tracking-[0.2em] text-[#70C8FF]">
            Related Space Missions
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {relatedMissions.map((mission) => (
              <Link
                key={mission.id}
                href="/missions"
                className="group rounded-2xl observatory-glass p-5 hover:border-[#70C8FF]/45 transition-colors space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono-hud uppercase tracking-[0.15em] text-[#91A1B8]">
                    {mission.agency} · {mission.status}
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[#91A1B8] group-hover:text-[#70C8FF]" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#DCE7F5]">
                  {mission.name}
                </h3>
                <p className="text-xs text-[#91A1B8] leading-relaxed">
                  {mission.objective}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Citation */}
      <footer className="rounded-2xl border border-[#DCE7F5]/12 bg-[#10182A]/45 p-5 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="space-y-1">
          <p className="font-mono-hud uppercase tracking-[0.15em] text-[#91A1B8]">
            Authoritative Source
          </p>
          <p className="text-[#DCE7F5]">{body.source.name}</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <span className="font-mono-hud text-[#91A1B8]">
            Last Verified: {body.source.lastUpdated}
          </span>
          <a
            href={body.source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-mono-hud text-[#70C8FF] hover:underline"
          >
            <span>Open NASA Record</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </footer>
    </main>
  );
}
