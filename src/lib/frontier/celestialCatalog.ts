import type { FrontierObject, RegionTheme } from "@/types/frontier";
import { getRegionTheme } from "./regions";
import { hashCoords, makeRegionSeed, mulberry32, REGION_SIZE } from "./seededRandom";

const REALISTIC_SLUGS = [
  "mercury",
  "venus",
  "earth",
  "mars",
  "jupiter",
  "saturn",
  "uranus",
  "neptune",
] as const;

const FICTIONAL_PREFIXES = [
  "Aether",
  "Vesper",
  "Kaelen",
  "Lyra",
  "Nyx",
  "Orin",
  "Sable",
  "Tarsis",
  "Zeph",
  "Caelum",
];

const FICTIONAL_SUFFIXES = [
  "Prime",
  "IV",
  "Spire",
  "Drift",
  "Relay",
  "Shard",
  "Haven",
  "Pulse",
];

export interface GeneratedRegion {
  seed: string;
  coords: [number, number, number];
  theme: RegionTheme;
  displayName: string;
  objects: FrontierObject[];
}

function isTooClose(
  pos: [number, number, number],
  existing: FrontierObject[],
  minDist: number
): boolean {
  for (const obj of existing) {
    const dx = pos[0] - obj.position[0];
    const dy = pos[1] - obj.position[1];
    const dz = pos[2] - obj.position[2];
    const d = Math.hypot(dx, dy, dz);
    if (d < minDist + obj.radius) return true;
  }
  return false;
}

export function generateRegionData(rx: number, ry: number, rz: number): GeneratedRegion {
  const seed = makeRegionSeed(rx, ry, rz);
  const theme = getRegionTheme(rx, ry, rz);
  const rand = mulberry32(hashCoords(rx, ry, rz));
  const isOrigin = rx === 0 && ry === 0 && rz === 0;
  const displayName = isOrigin ? "Solis Gate (Starting Sector)" : `${theme.name} [${rx}, ${ry}, ${rz}]`;

  const cx = rx * REGION_SIZE;
  const cy = ry * REGION_SIZE;
  const cz = rz * REGION_SIZE;
  const half = REGION_SIZE * 0.42;

  const objects: FrontierObject[] = [];

  if (isOrigin) {
    // Curated starting region with safe spawn space around (0,0,0)
    objects.push(
      {
        id: `${seed}_earth_echo`,
        slug: "solis-terra",
        name: "Terra Analog",
        category: "planet",
        isFictional: false,
        regionSeed: seed,
        regionName: displayName,
        position: [-22, 2, -26],
        radius: 3.4,
        color: "#3b82f6",
        accentColor: "#70C8FF",
        description:
          "Earth-inspired terrestrial world with layered cloud cover and an orbiting lunar companion.",
        realisticSlug: "earth",
        maxIntegrity: 100,
        pointsPerPulse: 25,
        eligibleForPulse: true,
      },
      {
        id: `${seed}_saturn_echo`,
        slug: "solis-kronos",
        name: "Kronos Ringworld",
        category: "planet",
        isFictional: false,
        regionSeed: seed,
        regionName: displayName,
        position: [28, -3, -34],
        radius: 3.8,
        color: "#e6c98a",
        accentColor: "#f5e0b5",
        description:
          "Ringed gas giant modeled after Saturn with concentric icy ring bands.",
        realisticSlug: "saturn",
        maxIntegrity: 120,
        pointsPerPulse: 30,
        eligibleForPulse: true,
      },
      {
        id: `${seed}_crystal_01`,
        slug: "prism-spire-alpha",
        name: "Prism Spire Alpha",
        category: "crystal-formation",
        isFictional: true,
        regionSeed: seed,
        regionName: displayName,
        position: [14, 5, -18],
        radius: 1.7,
        color: "#67E8F9",
        accentColor: "#A78BFA",
        description:
          "Fictional resonant space crystal formation emitting harmonic light pulses.",
        maxIntegrity: 60,
        pointsPerPulse: 30,
        eligibleForPulse: true,
      },
      {
        id: `${seed}_asteroid_01`,
        slug: "solis-belt-shard",
        name: "Vesta Fragment 01",
        category: "asteroid",
        isFictional: false,
        regionSeed: seed,
        regionName: displayName,
        position: [-14, -2, -16],
        radius: 1.35,
        color: "#94A3B8",
        accentColor: "#CBD5E1",
        description:
          "Silicate-rich asteroid fragment drifting along the sector perimeter.",
        maxIntegrity: 50,
        pointsPerPulse: 25,
        eligibleForPulse: true,
      },
      {
        id: `${seed}_comet_01`,
        slug: "solis-comet-halley",
        name: "C/Solis Ice Comet",
        category: "comet",
        isFictional: false,
        regionSeed: seed,
        regionName: displayName,
        position: [6, 9, -38],
        radius: 1.1,
        color: "#BAE6FD",
        accentColor: "#70C8FF",
        description:
          "Icy comet trailing an ionized dust and vapor tail.",
        maxIntegrity: 50,
        pointsPerPulse: 25,
        eligibleForPulse: true,
      }
    );
    return { seed, coords: [rx, ry, rz], theme, displayName, objects };
  }

  const targetCount = 7 + Math.floor(rand() * 4);
  let attempts = 0;

  while (objects.length < targetCount && attempts < 45) {
    attempts++;
    const px = cx + (rand() * 2 - 1) * half;
    const py = cy + (rand() * 2 - 1) * (half * 0.55);
    const pz = cz + (rand() * 2 - 1) * half;

    // Keep safe navigation bubble around global origin (0,0,0)
    if (Math.hypot(px, py, pz) < 18) continue;
    if (isTooClose([px, py, pz], objects, 10)) continue;

    const roll = rand();
    const prefix = FICTIONAL_PREFIXES[Math.floor(rand() * FICTIONAL_PREFIXES.length)];
    const suffix = FICTIONAL_SUFFIXES[Math.floor(rand() * FICTIONAL_SUFFIXES.length)];

    if (roll < 0.34) {
      const rSlug = REALISTIC_SLUGS[Math.floor(rand() * REALISTIC_SLUGS.length)];
      const radius = 2.6 + rand() * 1.9;
      objects.push({
        id: `${seed}_planet_${objects.length}`,
        slug: `${seed}-${rSlug}-${objects.length}`,
        name: `${prefix} ${rSlug.charAt(0).toUpperCase() + rSlug.slice(1)}`,
        category: "planet",
        isFictional: true,
        regionSeed: seed,
        regionName: displayName,
        position: [px, py, pz],
        radius,
        color: theme.primaryColor,
        accentColor: theme.secondaryColor,
        description: `Fictional exoplanet inspired by ${rSlug}'s planetary structure inside ${theme.name}.`,
        realisticSlug: rSlug,
        maxIntegrity: 100,
        pointsPerPulse: 25,
        eligibleForPulse: true,
      });
    } else if (roll < 0.52) {
      objects.push({
        id: `${seed}_asteroid_${objects.length}`,
        slug: `${seed}-asteroid-${objects.length}`,
        name: `${prefix} Asteroid ${objects.length + 1}`,
        category: "asteroid",
        isFictional: true,
        regionSeed: seed,
        regionName: displayName,
        position: [px, py, pz],
        radius: 1.1 + rand() * 0.9,
        color: "#94A3B8",
        accentColor: theme.primaryColor,
        description: "Irregular rocky asteroid tumbling through deep space.",
        maxIntegrity: 50,
        pointsPerPulse: 25,
        eligibleForPulse: true,
      });
    } else if (roll < 0.66) {
      objects.push({
        id: `${seed}_comet_${objects.length}`,
        slug: `${seed}-comet-${objects.length}`,
        name: `Comet ${prefix}-${objects.length + 1}`,
        category: "comet",
        isFictional: true,
        regionSeed: seed,
        regionName: displayName,
        position: [px, py, pz],
        radius: 1.0 + rand() * 0.5,
        color: "#BAE6FD",
        accentColor: "#70C8FF",
        description: "Volatile-rich comet with an animated luminous particle tail.",
        maxIntegrity: 50,
        pointsPerPulse: 25,
        eligibleForPulse: true,
      });
    } else if (roll < 0.8) {
      objects.push({
        id: `${seed}_star_${objects.length}`,
        slug: `${seed}-star-${objects.length}`,
        name: `${prefix} ${suffix} Star`,
        category: "star",
        isFictional: true,
        regionSeed: seed,
        regionName: displayName,
        position: [px, py, pz],
        radius: 3.6 + rand() * 1.6,
        color: theme.primaryColor,
        accentColor: theme.secondaryColor,
        description: "Radiant fictional star anchoring local dust and clusters.",
        realisticSlug: "sun",
        maxIntegrity: 150,
        pointsPerPulse: 30,
        eligibleForPulse: true,
      });
    } else if (roll < 0.92) {
      objects.push({
        id: `${seed}_crystal_${objects.length}`,
        slug: `${seed}-crystal-${objects.length}`,
        name: `${prefix} Crystal ${suffix}`,
        category: "crystal-formation",
        isFictional: true,
        regionSeed: seed,
        regionName: displayName,
        position: [px, py, pz],
        radius: 1.5 + rand() * 0.8,
        color: theme.secondaryColor,
        accentColor: "#FFFFFF",
        description: "Fictional crystalline structure resonating with cosmic energy.",
        maxIntegrity: 60,
        pointsPerPulse: 30,
        eligibleForPulse: true,
      });
    } else {
      objects.push({
        id: `${seed}_nebula_${objects.length}`,
        slug: `${seed}-nebula-${objects.length}`,
        name: `${prefix} Nebula Cloud`,
        category: "nebula",
        isFictional: true,
        regionSeed: seed,
        regionName: displayName,
        position: [px, py, pz],
        radius: 5.5 + rand() * 2.5,
        color: theme.primaryColor,
        accentColor: theme.secondaryColor,
        description: "Luminous interstellar gas cloud that ripples when pulsed.",
        maxIntegrity: 75,
        pointsPerPulse: 25,
        eligibleForPulse: true,
      });
    }
  }

  return { seed, coords: [rx, ry, rz], theme, displayName, objects };
}
