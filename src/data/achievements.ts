export interface AchievementRule {
  slug: string;
  title: string;
  description: string;
  criteriaLabel: string;
}

export const ACHIEVEMENT_RULES: AchievementRule[] = [
  {
    slug: "first-discovery",
    title: "First Discovery",
    description: "Logged your first celestial body exploration in the observatory.",
    criteriaLabel: "Explore 1 celestial body",
  },
  {
    slug: "planet-explorer",
    title: "Planet Explorer",
    description: "Surveyed three distinct planets across the solar system.",
    criteriaLabel: "Explore 3 different planets",
  },
  {
    slug: "solar-system-explorer",
    title: "Solar System Explorer",
    description: "Completed an exploration survey of all eight major planets.",
    criteriaLabel: "Explore all 8 planets",
  },
  {
    slug: "mission-collector",
    title: "Mission Collector",
    description: "Bookmarked three space missions in your research archive.",
    criteriaLabel: "Bookmark 3 space missions",
  },
];
