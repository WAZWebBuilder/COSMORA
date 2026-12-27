import type { RegionTheme } from "@/types/frontier";
import { hashCoords } from "./seededRandom";

export const REGION_THEMES: RegionTheme[] = [
  {
    id: "azure-reach",
    name: "Azure Reach",
    description: "Luminous blue nebula clouds and crisp high-energy star clusters.",
    primaryColor: "#70C8FF",
    secondaryColor: "#38BDF8",
    fogColor: "#060D1E",
    starTint: "#DCE7F5",
    starDensity: 1,
  },
  {
    id: "crimson-drift",
    name: "Crimson Drift",
    description: "Warm amber and crimson gas filaments surrounding young stars.",
    primaryColor: "#FB7185",
    secondaryColor: "#F59E0B",
    fogColor: "#140812",
    starTint: "#FFE4D6",
    starDensity: 0.95,
  },
  {
    id: "violet-expanse",
    name: "Violet Expanse",
    description: "Deep violet nebulae framed by distant spiral galaxy silhouettes.",
    primaryColor: "#A78BFA",
    secondaryColor: "#C084FC",
    fogColor: "#0C081B",
    starTint: "#EDE9FE",
    starDensity: 1.05,
  },
  {
    id: "emerald-veil",
    name: "Emerald Veil",
    description: "Teal interstellar dust veils drifting past icy outer worlds.",
    primaryColor: "#34D399",
    secondaryColor: "#2DD4BF",
    fogColor: "#061314",
    starTint: "#D1FAE5",
    starDensity: 0.9,
  },
  {
    id: "golden-core",
    name: "Golden Core",
    description: "Dense golden-orange star fields radiating warm stellar light.",
    primaryColor: "#FBBF24",
    secondaryColor: "#FB923C",
    fogColor: "#140E06",
    starTint: "#FEF3C7",
    starDensity: 1.15,
  },
  {
    id: "silent-expanse",
    name: "Silent Expanse",
    description: "Sparse starlight, dark dust lanes, and isolated rogue worlds.",
    primaryColor: "#94A3B8",
    secondaryColor: "#64748B",
    fogColor: "#05070E",
    starTint: "#CBD5E1",
    starDensity: 0.55,
  },
  {
    id: "crystal-nebula",
    name: "Crystal Nebula",
    description: "Fictional sector filled with resonant crystal formations and prism haze.",
    primaryColor: "#67E8F9",
    secondaryColor: "#F472B6",
    fogColor: "#080E1A",
    starTint: "#E0F2FE",
    starDensity: 0.95,
  },
  {
    id: "ancient-spiral",
    name: "Ancient Spiral",
    description: "Sweeping spiral-galaxy scenery and dense ancient star clusters.",
    primaryColor: "#818CF8",
    secondaryColor: "#70C8FF",
    fogColor: "#080A1A",
    starTint: "#E0E7FF",
    starDensity: 1.2,
  },
];

export function getRegionTheme(rx: number, ry: number, rz: number): RegionTheme {
  if (rx === 0 && ry === 0 && rz === 0) {
    return REGION_THEMES[0]; // Azure Reach for curated starting sector
  }
  const idx = hashCoords(rx, ry, rz) % REGION_THEMES.length;
  return REGION_THEMES[idx];
}
