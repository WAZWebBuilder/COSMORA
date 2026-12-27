"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useReducedMotion } from "motion/react";
import {
  Award,
  BookOpen,
  Compass,
  Pause,
  Play,
  RotateCcw,
  Settings2,
  Sparkles,
  Trophy,
  Zap,
} from "lucide-react";
import { useFlightControls } from "@/hooks/useFlightControls";
import { useObservatory } from "@/components/observatory/ObservatoryProvider";
import { useCosmoAssistant } from "@/components/layout/ObservatoryShell";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { GeneratedRegion } from "@/lib/frontier/celestialCatalog";
import {
  computeTargetVisualState,
  createInitialTargetState,
  getTransformationSummary,
  PULSE_COOLDOWN_MS,
  PULSE_MAX_RANGE,
} from "@/lib/frontier/arcadeRules";
import type { ActivePulse } from "@/components/3d/CosmicPulseEffect";
import type {
  FrontierObject,
  RocketSkinId,
  TargetRuntimeState,
} from "@/types/frontier";

const CosmicFrontierCanvas = dynamic(
  () =>
    import("@/scenes/frontier/CosmicFrontierCanvas").then(
      (m) => m.CosmicFrontierCanvas
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#070B16]">
        <p className="rounded-full observatory-glass px-4 py-2 text-xs font-mono-hud uppercase tracking-[0.18em] text-[#70C8FF]">
          Initializing Cosmic Frontier Sector...
        </p>
      </div>
    ),
  }
);

export function CosmicFrontierGame() {
  const prefersReducedMotion = useReducedMotion();
  const { user, supabaseConfigured, toggleSaveObject, isObjectSaved } = useObservatory();
  const { openAssistant } = useCosmoAssistant();
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);

  const rocketPosRef = useRef(new THREE.Vector3(0, 0, 0));
  const [paused, setPaused] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [lowEffects, setLowEffects] = useState(Boolean(prefersReducedMotion));
  const [skin, setSkin] = useState<RocketSkinId>("observatory-white");
  const [sensitivity, setSensitivity] = useState(1.0);
  const [resetSignal, setResetSignal] = useState(0);

  const [speed, setSpeed] = useState(0);
  const [coords, setCoords] = useState<[number, number, number]>([0, 0, 0]);
  const [currentRegion, setCurrentRegion] = useState<GeneratedRegion | null>(null);
  const [nearbyObjects, setNearbyObjects] = useState<FrontierObject[]>([]);
  const [selectedObject, setSelectedObject] = useState<FrontierObject | null>(null);
  const [targetStates, setTargetStates] = useState<Record<string, TargetRuntimeState>>({});
  const [activePulses, setActivePulses] = useState<ActivePulse[]>([]);
  const [cooldownReadyAt, setCooldownReadyAt] = useState(0);
  const [cooldownProgress, setCooldownProgress] = useState(1);

  const [discoveryToast, setDiscoveryToast] = useState<string | null>(null);
  const [transformationBanner, setTransformationBanner] = useState<{
    title: string;
    subtitle: string;
    objectName: string;
    regionName: string;
    points: number;
  } | null>(null);

  const discoveredRegionsRef = useRef<Set<string>>(new Set());
  const sessionIdRef = useRef<string | null>(null);
  const unsyncedDistRef = useRef(0);
  const savedTargetsRef = useRef<
    Map<string, { integrity_points: number; transformation_completed: boolean }>
  >(new Map());

  const handleReset = useCallback(() => {
    setResetSignal((n) => n + 1);
    setSelectedObject(null);
    setPaused(false);
  }, []);

  const handleTogglePause = useCallback(() => {
    setPaused((p) => !p);
  }, []);

  // Start/sync/close flight session & load persisted target states in Supabase
  useEffect(() => {
    if (!supabase || !user) return;
    let active = true;

    supabase
      .rpc("start_frontier_session", { p_region_seed: "sector_0_0_0" })
      .then(({ data }) => {
        if (active && typeof data === "string") {
          sessionIdRef.current = data;
        }
      });

    supabase
      .from("frontier_target_states")
      .select("region_seed, object_slug, integrity_points, transformation_completed")
      .eq("user_id", user.id)
      .then(({ data }) => {
        if (!active || !Array.isArray(data)) return;
        const map = new Map<
          string,
          { integrity_points: number; transformation_completed: boolean }
        >();
        for (const row of data) {
          map.set(`${row.region_seed}:${row.object_slug}`, {
            integrity_points: row.integrity_points,
            transformation_completed: row.transformation_completed,
          });
        }
        savedTargetsRef.current = map;

        // Reconcile any already-streamed objects
        setTargetStates((prev) => {
          let changed = false;
          const next = { ...prev };
          for (const obj of nearbyObjects) {
            const saved = map.get(`${obj.regionSeed}:${obj.slug}`);
            if (saved) {
              next[obj.id] = {
                integrityPoints: saved.integrity_points,
                maxIntegrity: obj.maxIntegrity,
                completed: saved.transformation_completed,
                visualState: computeTargetVisualState(
                  saved.integrity_points,
                  obj.maxIntegrity,
                  saved.transformation_completed
                ),
              };
              changed = true;
            }
          }
          return changed ? next : prev;
        });
      });

    const syncInterval = setInterval(() => {
      const sid = sessionIdRef.current;
      const delta = Math.round(unsyncedDistRef.current);
      if (sid && delta > 0) {
        unsyncedDistRef.current = 0;
        supabase.rpc("sync_frontier_session_progress", {
          p_session_id: sid,
          p_distance_delta: delta,
          p_end_session: false,
        });
      }
    }, 15_000);

    return () => {
      active = false;
      clearInterval(syncInterval);
      const sid = sessionIdRef.current;
      if (sid) {
        const delta = Math.round(unsyncedDistRef.current);
        unsyncedDistRef.current = 0;
        supabase.rpc("sync_frontier_session_progress", {
          p_session_id: sid,
          p_distance_delta: delta,
          p_end_session: true,
        });
      }
    };
  }, [supabase, user]); // eslint-disable-line react-hooks/exhaustive-deps

  // Cooldown progress ticker
  useEffect(() => {
    if (cooldownProgress >= 1) return;
    const id = setInterval(() => {
      const now = performance.now();
      const remaining = cooldownReadyAt - now;
      if (remaining <= 0) {
        setCooldownProgress(1);
      } else {
        setCooldownProgress(1 - remaining / PULSE_COOLDOWN_MS);
      }
    }, 60);
    return () => clearInterval(id);
  }, [cooldownProgress, cooldownReadyAt]);

  const handleRegionsStreamed = useCallback(
    (current: GeneratedRegion, allActive: GeneratedRegion[]) => {
      setCurrentRegion(current);

      const allObjs = allActive.flatMap((r) => r.objects);
      setNearbyObjects(allObjs);

      // Initialize runtime target states for newly streamed objects (reconciled with Supabase)
      setTargetStates((prev) => {
        let changed = false;
        const next = { ...prev };
        for (const obj of allObjs) {
          if (!next[obj.id]) {
            const saved = savedTargetsRef.current.get(`${obj.regionSeed}:${obj.slug}`);
            if (saved) {
              next[obj.id] = {
                integrityPoints: saved.integrity_points,
                maxIntegrity: obj.maxIntegrity,
                completed: saved.transformation_completed,
                visualState: computeTargetVisualState(
                  saved.integrity_points,
                  obj.maxIntegrity,
                  saved.transformation_completed
                ),
              };
            } else {
              next[obj.id] = createInitialTargetState(obj);
            }
            changed = true;
          }
        }
        return changed ? next : prev;
      });

      // Record region discovery once per session + persist to Supabase
      if (!discoveredRegionsRef.current.has(current.seed)) {
        discoveredRegionsRef.current.add(current.seed);
        setDiscoveryToast(`Entered ${current.displayName}`);
        setTimeout(() => setDiscoveryToast(null), 3200);

        if (supabase && user) {
          supabase.rpc("record_frontier_discovery", {
            p_region_seed: current.seed,
            p_region_name: current.displayName,
            p_object_type: "region",
            p_object_slug: current.seed,
            p_metadata: { theme: current.theme.id },
          });
        }
      }
    },
    [supabase, user]
  );

  const handleSelectObject = useCallback(
    (obj: FrontierObject) => {
      setSelectedObject(obj);
      if (supabase && user) {
        supabase.rpc("record_frontier_discovery", {
          p_region_seed: obj.regionSeed,
          p_region_name: obj.regionName,
          p_object_type: obj.category,
          p_object_slug: obj.slug,
          p_metadata: { name: obj.name, isFictional: obj.isFictional },
        });
      }
    },
    [supabase, user]
  );

  const handlePulse = useCallback(async () => {
    if (paused) return;
    const now = performance.now();
    if (now < cooldownReadyAt) return;

    // Pick selected object if in range, otherwise nearest eligible object in range
    const rPos = rocketPosRef.current;
    let target = selectedObject;

    const distToSelected = target
      ? Math.hypot(
          target.position[0] - rPos.x,
          target.position[1] - rPos.y,
          target.position[2] - rPos.z
        )
      : Infinity;

    if (!target || distToSelected > PULSE_MAX_RANGE) {
      let bestDist = PULSE_MAX_RANGE;
      let bestObj: FrontierObject | null = null;
      for (const obj of nearbyObjects) {
        const st = targetStates[obj.id];
        if (st?.completed) continue;
        const d = Math.hypot(
          obj.position[0] - rPos.x,
          obj.position[1] - rPos.y,
          obj.position[2] - rPos.z
        );
        if (d < bestDist) {
          bestDist = d;
          bestObj = obj;
        }
      }
      target = bestObj;
      if (target) setSelectedObject(target);
    }

    if (!target || !target.eligibleForPulse) {
      setDiscoveryToast("Fly closer to a celestial object to emit Cosmic Pulse.");
      setTimeout(() => setDiscoveryToast(null), 2200);
      return;
    }

    const currentState = targetStates[target.id] ?? createInitialTargetState(target);
    if (currentState.completed) return;

    setCooldownReadyAt(now + PULSE_COOLDOWN_MS);
    setCooldownProgress(0);

    const pulseId = Math.floor(now * 1000 + Math.random() * 1000);
    setActivePulses((prev) => [
      ...prev,
      {
        id: pulseId,
        origin: [rPos.x, rPos.y, rPos.z],
        target: target!.position,
        color: target!.accentColor,
        startedAt: now,
      },
    ]);

    const nextIntegrity = Math.max(0, currentState.integrityPoints - target.pointsPerPulse);
    const nowCompleted = nextIntegrity === 0;

    setTargetStates((prev) => ({
      ...prev,
      [target!.id]: {
        integrityPoints: nextIntegrity,
        maxIntegrity: target!.maxIntegrity,
        completed: nowCompleted,
        visualState: computeTargetVisualState(
          nextIntegrity,
          target!.maxIntegrity,
          nowCompleted
        ),
      },
    }));

    if (nowCompleted) {
      const summary = getTransformationSummary(target);
      setTransformationBanner({
        title: summary.title,
        subtitle: summary.subtitle,
        objectName: target.name,
        regionName: target.regionName,
        points: target.pointsPerPulse,
      });
    }

    if (supabase && user) {
      await supabase.rpc("record_frontier_pulse", {
        p_region_seed: target.regionSeed,
        p_object_type: target.category,
        p_object_slug: target.slug,
        p_max_integrity: target.maxIntegrity,
        p_points: target.pointsPerPulse,
      });
    }
  }, [
    paused,
    cooldownReadyAt,
    selectedObject,
    nearbyObjects,
    targetStates,
    supabase,
    user,
  ]);

  const inputRef = useFlightControls({
    paused,
    onPulse: handlePulse,
    onTogglePause: handleTogglePause,
    onReset: handleReset,
  });

  const handleTelemetry = useCallback(
    (spd: number, distDelta: number, pos: [number, number, number]) => {
      setSpeed(spd);
      unsyncedDistRef.current += distDelta;
      setCoords(pos);
    },
    []
  );

  const handleCompletePulse = useCallback((id: number) => {
    setActivePulses((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const handleReplayRegion = async () => {
    if (!currentRegion) return;
    setTargetStates((prev) => {
      const next = { ...prev };
      for (const obj of currentRegion.objects) {
        next[obj.id] = createInitialTargetState(obj);
      }
      return next;
    });
    setTransformationBanner(null);

    if (supabase && user) {
      await supabase
        .from("frontier_target_states")
        .delete()
        .eq("user_id", user.id)
        .eq("region_seed", currentRegion.seed);
    }
  };

  const selectedState = selectedObject
    ? targetStates[selectedObject.id] ?? createInitialTargetState(selectedObject)
    : null;

  return (
    <div className="relative h-[100svh] w-full overflow-hidden bg-[#070B16] select-none touch-none">
      {/* 3D Flight Viewport */}
      <CosmicFrontierCanvas
        inputRef={inputRef}
        rocketPosRef={rocketPosRef}
        paused={paused}
        lowEffects={lowEffects}
        skin={skin}
        resetSignal={resetSignal}
        sensitivity={sensitivity}
        selectedObjectId={selectedObject?.id ?? null}
        targetStates={targetStates}
        activePulses={activePulses}
        onCompletePulse={handleCompletePulse}
        onSelectObject={handleSelectObject}
        onTelemetry={handleTelemetry}
        onRegionsStreamed={handleRegionsStreamed}
      />

      {/* Top HUD Bar */}
      <div className="pointer-events-none fixed top-20 inset-x-0 z-20 px-4 sm:px-6 flex flex-wrap items-start justify-between gap-3">
        {/* Region & Telemetry */}
        <div className="pointer-events-auto rounded-2xl observatory-glass px-4 py-3 space-y-1 max-w-xs">
          <p className="text-[10px] font-mono-hud uppercase tracking-[0.18em] text-[#70C8FF]">
            COSMIC FRONTIER // {currentRegion?.theme.name ?? "Azure Reach"}
          </p>
          <p className="font-display text-sm font-bold text-[#DCE7F5]">
            {currentRegion?.displayName ?? "Solis Gate"}
          </p>
          <div className="flex items-center gap-4 text-[11px] font-mono-hud text-[#91A1B8]">
            <span>SPD {speed.toFixed(1)} u/s</span>
            <span>
              XYZ {Math.round(coords[0])},{Math.round(coords[1])},{Math.round(coords[2])}
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleTogglePause}
            aria-label={paused ? "Resume flight" : "Pause flight"}
            className="inline-flex items-center gap-1.5 rounded-full observatory-glass px-3.5 py-2 text-xs font-mono-hud uppercase tracking-[0.14em] text-[#DCE7F5] hover:border-[#70C8FF]/50 cursor-pointer"
          >
            {paused ? <Play className="h-3.5 w-3.5 text-[#70D6B0]" /> : <Pause className="h-3.5 w-3.5 text-[#F5C978]" />}
            <span className="hidden sm:inline">{paused ? "Resume" : "Pause"}</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset rocket to starting sector"
            className="inline-flex items-center gap-1.5 rounded-full observatory-glass px-3.5 py-2 text-xs font-mono-hud uppercase tracking-[0.14em] text-[#DCE7F5] hover:border-[#70C8FF]/50 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#70C8FF]" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <button
            type="button"
            onClick={() => setSettingsOpen((s) => !s)}
            aria-label="Flight settings"
            className="inline-flex items-center gap-1.5 rounded-full observatory-glass px-3.5 py-2 text-xs font-mono-hud uppercase tracking-[0.14em] text-[#DCE7F5] hover:border-[#A78BFA]/50 cursor-pointer"
          >
            <Settings2 className="h-3.5 w-3.5 text-[#A78BFA]" />
            <span className="hidden sm:inline">Settings</span>
          </button>

          <Link
            href="/frontier/records"
            className="inline-flex items-center gap-1.5 rounded-full observatory-glass px-3.5 py-2 text-xs font-mono-hud uppercase tracking-[0.14em] text-[#DCE7F5] hover:border-[#70D6B0]/50"
          >
            <Trophy className="h-3.5 w-3.5 text-[#70D6B0]" />
            <span className="hidden sm:inline">Records</span>
          </Link>

          <Link
            href="/frontier/guide"
            className="inline-flex items-center gap-1.5 rounded-full observatory-glass px-3.5 py-2 text-xs font-mono-hud uppercase tracking-[0.14em] text-[#DCE7F5] hover:border-[#70C8FF]/50"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#70C8FF]" />
            <span className="hidden sm:inline">Guide</span>
          </Link>
        </div>
      </div>

      {/* Discovery Notification Toast */}
      {discoveryToast && (
        <div
          role="status"
          className="fixed top-36 left-1/2 -translate-x-1/2 z-30 rounded-full observatory-glass border-[#70C8FF]/50 px-5 py-2 text-xs font-mono-hud uppercase tracking-[0.16em] text-[#DCE7F5] shadow-lg"
        >
          {discoveryToast}
        </div>
      )}

      {/* Selected Object HUD Card */}
      {selectedObject && selectedState && (
        <aside
          aria-label="Selected Frontier Object"
          className="fixed bottom-24 left-4 sm:left-6 z-20 w-[calc(100%-2rem)] sm:w-80 rounded-2xl observatory-glass p-4 space-y-3"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[10px] font-mono-hud uppercase tracking-[0.16em] text-[#70C8FF]">
                {selectedObject.category} ·{" "}
                {selectedObject.isFictional ? "Fictional Discovery" : "Real-Inspired"}
              </p>
              <h2 className="font-display text-lg font-bold text-[#DCE7F5]">
                {selectedObject.name}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setSelectedObject(null)}
              className="text-xs font-mono-hud text-[#91A1B8] hover:text-[#DCE7F5] cursor-pointer"
            >
              Close
            </button>
          </div>

          <p className="text-xs text-[#91A1B8] leading-relaxed">
            {selectedObject.description}
          </p>

          {/* Abstract Game Integrity Bar */}
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-mono-hud uppercase tracking-[0.14em] text-[#91A1B8]">
              <span>Celestial Integrity (Arcade)</span>
              <span className="text-[#70C8FF]">
                {selectedState.integrityPoints} / {selectedState.maxIntegrity}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#070B16] overflow-hidden border border-[#DCE7F5]/10">
              <div
                className="h-full bg-gradient-to-r from-[#70D6B0] to-[#70C8FF] transition-all duration-300"
                style={{
                  width: `${Math.round(
                    (selectedState.integrityPoints / Math.max(selectedState.maxIntegrity, 1)) * 100
                  )}%`,
                }}
              />
            </div>
          </div>

          {selectedObject.realisticSlug && (
            <button
              type="button"
              onClick={() => toggleSaveObject("planet", selectedObject.realisticSlug!)}
              className="w-full rounded-full border border-[#A78BFA]/45 bg-[#A78BFA]/10 px-3 py-1.5 text-[11px] font-mono-hud uppercase tracking-[0.14em] text-[#DCE7F5] hover:bg-[#A78BFA]/20 cursor-pointer"
            >
              {isObjectSaved("planet", selectedObject.realisticSlug)
                ? "Saved in MY OBSERVATORY"
                : `Save ${selectedObject.realisticSlug} to Observatory`}
            </button>
          )}
        </aside>
      )}

      {/* Bottom Controls: Pulse Button + Mobile Touch Pad + Desktop Hint */}
      <div className="pointer-events-none fixed bottom-5 inset-x-0 z-20 px-4 sm:px-6 flex items-end justify-between gap-4">
        {/* On-Screen Flight Thrusters (Desktop & Mobile) */}
        <div className="pointer-events-auto flex items-end gap-2">
          <div className="grid grid-cols-3 gap-1.5">
            <div />
            <button
              type="button"
              aria-label="Fly forward (W)"
              onPointerDown={() => {
                inputRef.current.forward = true;
              }}
              onPointerUp={() => {
                inputRef.current.forward = false;
              }}
              onPointerLeave={() => {
                inputRef.current.forward = false;
              }}
              className="h-10 w-10 rounded-xl observatory-glass text-xs font-mono-hud text-[#DCE7F5] hover:border-[#70C8FF]/60 active:bg-[#70C8FF]/25 cursor-pointer"
            >
              ▲
            </button>
            <div />
            <button
              type="button"
              aria-label="Steer left (A)"
              onPointerDown={() => {
                inputRef.current.left = true;
              }}
              onPointerUp={() => {
                inputRef.current.left = false;
              }}
              onPointerLeave={() => {
                inputRef.current.left = false;
              }}
              className="h-10 w-10 rounded-xl observatory-glass text-xs font-mono-hud text-[#DCE7F5] hover:border-[#70C8FF]/60 active:bg-[#70C8FF]/25 cursor-pointer"
            >
              ◀
            </button>
            <button
              type="button"
              aria-label="Reverse (S)"
              onPointerDown={() => {
                inputRef.current.backward = true;
              }}
              onPointerUp={() => {
                inputRef.current.backward = false;
              }}
              onPointerLeave={() => {
                inputRef.current.backward = false;
              }}
              className="h-10 w-10 rounded-xl observatory-glass text-xs font-mono-hud text-[#DCE7F5] hover:border-[#70C8FF]/60 active:bg-[#70C8FF]/25 cursor-pointer"
            >
              ▼
            </button>
            <button
              type="button"
              aria-label="Steer right (D)"
              onPointerDown={() => {
                inputRef.current.right = true;
              }}
              onPointerUp={() => {
                inputRef.current.right = false;
              }}
              onPointerLeave={() => {
                inputRef.current.right = false;
              }}
              className="h-10 w-10 rounded-xl observatory-glass text-xs font-mono-hud text-[#DCE7F5] hover:border-[#70C8FF]/60 active:bg-[#70C8FF]/25 cursor-pointer"
            >
              ▶
            </button>
          </div>

          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              aria-label="Ascend (Space)"
              onPointerDown={() => {
                inputRef.current.up = true;
              }}
              onPointerUp={() => {
                inputRef.current.up = false;
              }}
              onPointerLeave={() => {
                inputRef.current.up = false;
              }}
              className="h-10 px-2.5 rounded-xl observatory-glass text-[10px] font-mono-hud uppercase text-[#DCE7F5] hover:border-[#70C8FF]/60 active:bg-[#70C8FF]/25 cursor-pointer"
            >
              Up
            </button>
            <button
              type="button"
              aria-label="Descend (Shift)"
              onPointerDown={() => {
                inputRef.current.down = true;
              }}
              onPointerUp={() => {
                inputRef.current.down = false;
              }}
              onPointerLeave={() => {
                inputRef.current.down = false;
              }}
              className="h-10 px-2.5 rounded-xl observatory-glass text-[10px] font-mono-hud uppercase text-[#DCE7F5] hover:border-[#70C8FF]/60 active:bg-[#70C8FF]/25 cursor-pointer"
            >
              Dn
            </button>
          </div>
        </div>

        {/* Desktop Keyboard Hint */}
        <div className="hidden md:flex items-center gap-3 rounded-full observatory-glass px-4 py-2 text-[11px] font-mono-hud text-[#91A1B8]">
          <span>WASD: Fly</span>
          <span>·</span>
          <span>Space/Shift: Altitude</span>
          <span>·</span>
          <span>F: Cosmic Pulse</span>
          <span>·</span>
          <span>B: Boost</span>
        </div>

        {/* Cosmic Pulse Action + COSMO AI */}
        <div className="pointer-events-auto flex items-center gap-2.5 sm:mr-36">
          <button
            type="button"
            onClick={handlePulse}
            disabled={cooldownProgress < 1 || paused}
            aria-label="Emit Cosmic Pulse arcade wave"
            className="inline-flex items-center gap-2 rounded-full bg-[#70C8FF]/20 border border-[#70C8FF]/70 px-5 py-3 text-xs font-mono-hud uppercase tracking-[0.16em] text-[#DCE7F5] hover:bg-[#70C8FF]/30 disabled:opacity-50 transition-colors cursor-pointer"
          >
            <Zap className="h-4 w-4 text-[#70C8FF]" aria-hidden="true" />
            <span>
              {cooldownProgress < 1 ? "Recharging..." : "Cosmic Pulse (F)"}
            </span>
          </button>

          <button
            type="button"
            onClick={openAssistant}
            aria-label="Ask COSMO AI"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full observatory-glass px-3.5 py-3 text-xs font-mono-hud uppercase tracking-[0.14em] text-[#A78BFA] hover:border-[#A78BFA]/60 cursor-pointer"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>Guide</span>
          </button>
        </div>
      </div>

      {/* Transformation Complete Overlay (Skippable) */}
      {transformationBanner && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={transformationBanner.title}
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
        >
          <div className="w-full max-w-md rounded-2xl observatory-glass p-6 space-y-4 text-center shadow-2xl">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#70D6B0]/20 border border-[#70D6B0]/50 text-[#70D6B0]">
              <Award className="h-5 w-5" />
            </div>
            <p className="text-[11px] font-mono-hud uppercase tracking-[0.18em] text-[#70D6B0]">
              {transformationBanner.title}
            </p>
            <h2 className="font-display text-2xl font-bold text-[#DCE7F5]">
              {transformationBanner.objectName}
            </h2>
            <p className="text-sm text-[#91A1B8]">
              {transformationBanner.subtitle}
            </p>
            <p className="text-xs font-mono-hud text-[#70C8FF]">
              Sector: {transformationBanner.regionName} · +{transformationBanner.points} Arcade Points
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setTransformationBanner(null)}
                className="rounded-full bg-[#70C8FF]/20 border border-[#70C8FF]/60 px-5 py-2 text-xs font-mono-hud uppercase tracking-[0.15em] text-[#DCE7F5] cursor-pointer"
              >
                Continue Exploring
              </button>
              <Link
                href="/frontier/records"
                className="rounded-full observatory-glass px-5 py-2 text-xs font-mono-hud uppercase tracking-[0.15em] text-[#DCE7F5]"
              >
                View Records
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Settings & Pause Modal */}
      {settingsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Cosmic Frontier Settings"
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
        >
          <div className="w-full max-w-md rounded-2xl observatory-glass p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#DCE7F5]">
                Flight &amp; Visual Settings
              </h2>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="text-xs font-mono-hud text-[#91A1B8] hover:text-[#DCE7F5] cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-mono-hud uppercase tracking-[0.14em] text-[#91A1B8]">
                Rocket Skin
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "observatory-white", label: "Observatory" },
                    { id: "solar-gold", label: "Solar Gold" },
                    { id: "nebula-violet", label: "Nebula" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSkin(item.id)}
                    className={`rounded-xl px-3 py-2 text-xs font-mono-hud cursor-pointer ${
                      skin === item.id
                        ? "bg-[#70C8FF]/20 border border-[#70C8FF] text-[#DCE7F5]"
                        : "bg-[#070B16]/60 border border-[#DCE7F5]/12 text-[#91A1B8]"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="steering-sens"
                className="flex justify-between text-xs font-mono-hud uppercase tracking-[0.14em] text-[#91A1B8]"
              >
                <span>Steering Sensitivity</span>
                <span className="text-[#70C8FF]">{sensitivity.toFixed(1)}×</span>
              </label>
              <input
                id="steering-sens"
                type="range"
                min="0.5"
                max="1.8"
                step="0.1"
                value={sensitivity}
                onChange={(e) => setSensitivity(Number(e.target.value))}
                className="w-full"
              />
            </div>

            <label className="flex items-center justify-between text-sm text-[#DCE7F5] cursor-pointer">
              <span>Low-Effects Performance Mode</span>
              <input
                type="checkbox"
                checked={lowEffects}
                onChange={(e) => setLowEffects(e.target.checked)}
              />
            </label>

            {!supabaseConfigured && (
              <p className="text-xs text-[#F5C978]">
                Note: Supabase is not configured in .env.local, so game records
                are session-only until credentials are added.
              </p>
            )}

            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleReplayRegion}
                className="inline-flex items-center gap-1.5 rounded-full observatory-glass px-4 py-2 text-xs font-mono-hud uppercase tracking-[0.14em] text-[#DCE7F5] cursor-pointer"
              >
                <Compass className="h-3.5 w-3.5 text-[#70C8FF]" />
                <span>Replay Current Sector</span>
              </button>
              <Link
                href="/explorer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE7F5]/15 px-4 py-2 text-xs font-mono-hud uppercase tracking-[0.14em] text-[#91A1B8] hover:text-[#DCE7F5]"
              >
                Exit to Solar System
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
