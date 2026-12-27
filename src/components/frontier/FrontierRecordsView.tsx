"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Compass, Sparkles, Trophy } from "lucide-react";
import { useObservatory } from "@/components/observatory/ObservatoryProvider";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type {
  FrontierDiscoveryRow,
  FrontierInteractionEventRow,
  FrontierPlayerStatsRow,
} from "@/types/frontier";

export function FrontierRecordsView() {
  const { supabaseConfigured, loading: authLoading, user } = useObservatory();
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);

  const [loading, setLoading] = useState(Boolean(supabase && user));
  const [stats, setStats] = useState<FrontierPlayerStatsRow | null>(null);
  const [discoveries, setDiscoveries] = useState<FrontierDiscoveryRow[]>([]);
  const [events, setEvents] = useState<FrontierInteractionEventRow[]>([]);

  useEffect(() => {
    if (!supabase || !user) return;

    let active = true;
    Promise.all([
      supabase
        .from("frontier_player_stats")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle(),
      supabase
        .from("frontier_discoveries")
        .select("*")
        .eq("user_id", user.id)
        .order("discovered_at", { ascending: false })
        .limit(12),
      supabase
        .from("frontier_interaction_events")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(12),
    ]).then(([sRes, dRes, eRes]) => {
      if (!active) return;
      if (sRes.data) setStats(sRes.data as FrontierPlayerStatsRow);
      if (dRes.data) setDiscoveries(dRes.data as FrontierDiscoveryRow[]);
      if (eRes.data) setEvents(eRes.data as FrontierInteractionEventRow[]);
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [supabase, user]);

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-6xl px-6 pt-32 pb-20">
        <div className="rounded-2xl observatory-glass p-8 text-center text-xs font-mono-hud uppercase tracking-[0.18em] text-[#70C8FF]">
          Loading COSMIC FRONTIER Records...
        </div>
      </div>
    );
  }

  if (!supabaseConfigured || !user) {
    return (
      <div className="mx-auto max-w-xl px-6 pt-32 pb-20">
        <div className="rounded-2xl observatory-glass p-8 space-y-4 text-center">
          <p className="text-xs font-mono-hud uppercase tracking-[0.18em] text-[#70C8FF]">
            COSMIC FRONTIER RECORDS
          </p>
          <h1 className="font-display text-3xl font-bold text-[#DCE7F5]">
            {supabaseConfigured ? "Sign in to view your flight log" : "Supabase Configuration Required"}
          </h1>
          <p className="text-sm text-[#91A1B8]">
            {supabaseConfigured
              ? "Your regions discovered, interaction points, and celestial transformation events are saved per observer account."
              : "Configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local to persist Frontier records."}
          </p>
          <div className="flex justify-center gap-3 pt-2">
            {supabaseConfigured && (
              <Link
                href="/login"
                className="rounded-full bg-[#70C8FF]/20 border border-[#70C8FF]/60 px-5 py-2 text-xs font-mono-hud uppercase tracking-[0.15em] text-[#DCE7F5]"
              >
                Sign In
              </Link>
            )}
            <Link
              href="/frontier"
              className="rounded-full observatory-glass px-5 py-2 text-xs font-mono-hud uppercase tracking-[0.15em] text-[#DCE7F5]"
            >
              Return to Flight
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const metricCards = [
    { label: "Flight Sessions", value: stats?.total_flight_sessions ?? 0 },
    { label: "Regions Discovered", value: stats?.regions_discovered ?? 0 },
    { label: "Interaction Events", value: stats?.total_interactions ?? 0 },
    { label: "Arcade Game Points", value: stats?.total_game_damage_points ?? 0 },
    { label: "Objects Transformed", value: stats?.objects_transformed ?? 0 },
    { label: "Planets Transformed", value: stats?.planets_transformed ?? 0 },
    { label: "Stars Transformed", value: stats?.stars_transformed ?? 0 },
    { label: "Asteroids Split", value: stats?.asteroids_split ?? 0 },
    {
      label: "Distance (Game Units)",
      value: Math.round(Number(stats?.distance_travelled_game_units ?? 0)),
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-6 pt-28 pb-20 space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <Link
            href="/frontier"
            className="inline-flex items-center gap-2 text-xs font-mono-hud uppercase tracking-[0.15em] text-[#91A1B8] hover:text-[#DCE7F5]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Cosmic Frontier</span>
          </Link>
          <h1 className="font-display text-4xl font-extrabold text-[#DCE7F5]">
            COSMIC FRONTIER RECORDS
          </h1>
          <p className="text-sm text-[#91A1B8]">
            All metrics below are fictional arcade game statistics persisted in
            your private Supabase observer log.
          </p>
        </div>

        <Link
          href="/frontier"
          className="inline-flex items-center gap-2 rounded-full bg-[#70C8FF]/15 border border-[#70C8FF]/55 px-5 py-2.5 text-xs font-mono-hud uppercase tracking-[0.15em] text-[#DCE7F5]"
        >
          <Compass className="h-4 w-4" />
          <span>Launch Flight</span>
        </Link>
      </div>

      {/* Summary Grid */}
      <dl className="grid gap-4 sm:grid-cols-3 lg:grid-cols-3">
        {metricCards.map((m) => (
          <div key={m.label} className="rounded-2xl observatory-glass p-5 space-y-1">
            <dt className="text-[11px] font-mono-hud uppercase tracking-[0.15em] text-[#91A1B8]">
              {m.label}
            </dt>
            <dd className="font-display text-3xl font-bold text-[#DCE7F5]">
              {m.value}
            </dd>
          </div>
        ))}
      </dl>

      {/* Recent Discoveries & Events */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-6 rounded-2xl observatory-glass p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#70C8FF]" />
            <h2 className="font-display text-xl font-bold text-[#DCE7F5]">
              Recent Discoveries
            </h2>
          </div>

          {discoveries.length === 0 ? (
            <p className="text-sm text-[#91A1B8]">
              No Frontier discoveries logged yet. Fly through sectors and click
              celestial objects to record them.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {discoveries.map((d) => (
                <li
                  key={d.id}
                  className="flex items-center justify-between rounded-xl bg-[#070B16]/65 border border-[#DCE7F5]/10 px-4 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-medium text-sm text-[#DCE7F5]">
                      {d.object_slug}
                    </p>
                    <p className="text-[#91A1B8]">
                      {d.region_name} · {d.object_type}
                    </p>
                  </div>
                  <span className="font-mono-hud text-[#70C8FF]">
                    {new Date(d.discovered_at).toLocaleDateString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="lg:col-span-6 rounded-2xl observatory-glass p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-[#A78BFA]" />
            <h2 className="font-display text-xl font-bold text-[#DCE7F5]">
              Interaction Event Log
            </h2>
          </div>

          {events.length === 0 ? (
            <p className="text-sm text-[#91A1B8]">
              No Cosmic Pulse events recorded yet.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {events.map((ev) => (
                <li
                  key={ev.id}
                  className="flex items-center justify-between rounded-xl bg-[#070B16]/65 border border-[#DCE7F5]/10 px-4 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-medium text-sm text-[#DCE7F5]">
                      {ev.object_slug}
                    </p>
                    <p className="text-[#91A1B8]">
                      {ev.event_type === "transformation_complete"
                        ? "Transformation Event"
                        : "Cosmic Pulse"}
                    </p>
                  </div>
                  <span className="font-mono-hud text-[#70D6B0]">
                    +{ev.interaction_points} pts
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
