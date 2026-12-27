export type RocketSkinId = "observatory-white" | "solar-gold" | "nebula-violet";

export type RegionThemeId =
  | "azure-reach"
  | "crimson-drift"
  | "violet-expanse"
  | "emerald-veil"
  | "golden-core"
  | "silent-expanse"
  | "crystal-nebula"
  | "ancient-spiral";

export interface RegionTheme {
  id: RegionThemeId;
  name: string;
  description: string;
  primaryColor: string;
  secondaryColor: string;
  fogColor: string;
  starTint: string;
  starDensity: number;
}

export type FrontierObjectCategory =
  | "planet"
  | "moon"
  | "dwarf-planet"
  | "asteroid"
  | "comet"
  | "star"
  | "nebula"
  | "galaxy-cluster"
  | "crystal-formation";

export interface FrontierObject {
  id: string;
  slug: string;
  name: string;
  category: FrontierObjectCategory;
  isFictional: boolean;
  regionSeed: string;
  regionName: string;
  position: [number, number, number];
  radius: number;
  color: string;
  accentColor: string;
  description: string;
  /** Reuses existing COSMORA RealisticPlanet texture slug when applicable */
  realisticSlug?:
    | "sun"
    | "mercury"
    | "venus"
    | "earth"
    | "mars"
    | "jupiter"
    | "saturn"
    | "uranus"
    | "neptune";
  maxIntegrity: number;
  pointsPerPulse: number;
  eligibleForPulse: boolean;
}

export type TargetVisualState =
  | "stable"
  | "charged"
  | "unstable"
  | "transforming"
  | "completed";

export interface TargetRuntimeState {
  integrityPoints: number;
  maxIntegrity: number;
  completed: boolean;
  visualState: TargetVisualState;
}

export interface FrontierPlayerStatsRow {
  user_id: string;
  total_flight_sessions: number;
  total_interactions: number;
  total_game_damage_points: number;
  objects_transformed: number;
  planets_transformed: number;
  stars_transformed: number;
  asteroids_split: number;
  regions_discovered: number;
  distance_travelled_game_units: number;
  updated_at: string;
}

export interface FrontierDiscoveryRow {
  id: string;
  user_id: string;
  region_seed: string;
  region_name: string;
  object_type: string;
  object_slug: string;
  discovered_at: string;
  metadata: Record<string, unknown>;
}

export interface FrontierInteractionEventRow {
  id: string;
  user_id: string;
  region_seed: string;
  object_type: string;
  object_slug: string;
  interaction_points: number;
  event_type: string;
  created_at: string;
}
