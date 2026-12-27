export type CelestialCategory = "star" | "terrestrial" | "gas-giant" | "ice-giant";

export interface CelestialFact {
  label: string;
  value: string;
  context?: string;
}

export interface CelestialBody {
  id: string;
  slug: string;
  name: string;
  designation: string;
  category: CelestialCategory;
  orderFromSun: number;
  tagline: string;
  summary: string;
  /** Visual parameters for the scale-inspired 3D observatory */
  visual: {
    radius: number;
    orbitRadius: number;
    orbitSpeed: number;
    axialTiltDeg: number;
    color: string;
    accentColor: string;
    atmosphereColor: string;
    hasRings?: boolean;
    ringInner?: number;
    ringOuter?: number;
    ringColor?: string;
  };
  keyFacts: CelestialFact[];
  atmosphere: {
    summary: string;
    composition: { gas: string; percentage: string }[];
  };
  highlights: string[];
  relatedMissionIds: string[];
  source: {
    name: string;
    url: string;
    lastUpdated: string;
  };
}

export type MissionStatus = "Historical" | "Active" | "Upcoming";

export interface SpaceMission {
  id: string;
  name: string;
  agency: string;
  status: MissionStatus;
  launchDate: string;
  timeframeLabel: string;
  target: string;
  objective: string;
  summary: string;
  keyDiscoveryOrMilestone: string;
  source: {
    name: string;
    url: string;
    lastUpdated: string;
  };
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}
