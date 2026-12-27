import type { Metadata } from "next";
import { CheckCircle2, Clock, ExternalLink, Radio } from "lucide-react";
import { SPACE_MISSIONS } from "@/data/missions";
import { MissionStatus } from "@/types/astronomy";
import { MissionBookmarkButton } from "@/components/observatory/MissionBookmarkButton";

export const metadata: Metadata = {
  title: "Missions & Discoveries — COSMORA",
  description:
    "Timeline of historical, active, and upcoming space exploration missions from NASA, ESA, and international partners.",
};

function StatusBadge({ status }: { status: MissionStatus }) {
  if (status === "Active") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#70D6B0]/45 bg-[#70D6B0]/10 px-3 py-1 text-[11px] font-mono-hud uppercase tracking-[0.14em] text-[#70D6B0]">
        <Radio className="h-3 w-3" aria-hidden="true" />
        <span>Active</span>
      </span>
    );
  }
  if (status === "Upcoming") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5C978]/45 bg-[#F5C978]/10 px-3 py-1 text-[11px] font-mono-hud uppercase tracking-[0.14em] text-[#F5C978]">
        <Clock className="h-3 w-3" aria-hidden="true" />
        <span>Upcoming / Ongoing</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#91A1B8]/40 bg-[#91A1B8]/10 px-3 py-1 text-[11px] font-mono-hud uppercase tracking-[0.14em] text-[#DCE7F5]">
      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
      <span>Historical</span>
    </span>
  );
}

export default function MissionsPage() {
  return (
    <main className="flex-1 mx-auto w-full max-w-6xl px-6 pt-28 pb-20 space-y-12">
      <header className="max-w-2xl space-y-3">
        <p className="text-xs font-mono-hud uppercase tracking-[0.2em] text-[#70C8FF]">
          Mission Chronology // Verified Archive
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#DCE7F5]">
          Missions &amp; Discoveries
        </h1>
        <p className="text-base text-[#91A1B8] leading-relaxed">
          From the Voyager Grand Tour to the James Webb Space Telescope and
          Europa Clipper. Historical milestones are separated from active and
          upcoming campaigns, with direct links to agency records.
        </p>
      </header>

      <ol className="relative space-y-6 border-l border-[#DCE7F5]/15 pl-6 sm:pl-8">
        {SPACE_MISSIONS.map((mission) => (
          <li key={mission.id} className="relative">
            <span
              aria-hidden="true"
              className="absolute -left-[31px] sm:-left-[39px] top-6 h-3 w-3 rounded-full border-2 border-[#70C8FF] bg-[#070B16]"
            />

            <article className="rounded-2xl observatory-glass p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-mono-hud uppercase tracking-[0.16em] text-[#91A1B8]">
                    {mission.agency} · {mission.timeframeLabel}
                  </p>
                  <h2 className="font-display text-2xl font-bold text-[#DCE7F5]">
                    {mission.name}
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={mission.status} />
                  <MissionBookmarkButton missionSlug={mission.id} />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-12">
                <div className="md:col-span-7 space-y-2">
                  <p className="text-sm text-[#DCE7F5]/90 leading-relaxed">
                    {mission.summary}
                  </p>
                  <p className="text-xs text-[#91A1B8] leading-relaxed">
                    <span className="font-mono-hud uppercase tracking-[0.12em] text-[#70C8FF]">
                      Objective:{" "}
                    </span>
                    {mission.objective}
                  </p>
                </div>

                <div className="md:col-span-5 rounded-xl bg-[#070B16]/60 border border-[#DCE7F5]/10 p-4 space-y-1.5">
                  <p className="text-[11px] font-mono-hud uppercase tracking-[0.15em] text-[#A78BFA]">
                    Key Milestone
                  </p>
                  <p className="text-xs text-[#DCE7F5]/90 leading-relaxed">
                    {mission.keyDiscoveryOrMilestone}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DCE7F5]/10 pt-3 text-xs">
                <span className="font-mono-hud text-[#91A1B8]">
                  Target: {mission.target} · Verified: {mission.source.lastUpdated}
                </span>
                <a
                  href={mission.source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-mono-hud text-[#70C8FF] hover:underline"
                >
                  <span>{mission.source.name}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </article>
          </li>
        ))}
      </ol>
    </main>
  );
}
