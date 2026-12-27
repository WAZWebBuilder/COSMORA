import { CelestialBody } from "@/types/astronomy";

export const CELESTIAL_BODIES: CelestialBody[] = [
  {
    id: "sun",
    slug: "sun",
    name: "Sun",
    designation: "SOL / G2V",
    category: "star",
    orderFromSun: 0,
    tagline: "The G-type main-sequence star anchoring our solar system.",
    summary:
      "The Sun holds roughly 99.86% of the solar system's total mass. Nuclear fusion in its core converts hydrogen into helium, radiating the energy that drives planetary climates and space weather.",
    visual: {
      radius: 1.85,
      orbitRadius: 0,
      orbitSpeed: 0,
      axialTiltDeg: 7.25,
      color: "#ff9b3d",
      accentColor: "#ffd27d",
      atmosphereColor: "#ff6b2b",
    },
    keyFacts: [
      { label: "Equatorial Radius", value: "696,340 km", context: "~109× Earth's radius" },
      { label: "Surface (Photosphere)", value: "~5,500 °C", context: "Core exceeds 15 million °C" },
      { label: "Age", value: "~4.6 billion yr", context: "Main-sequence yellow dwarf" },
      { label: "Distance to Earth", value: "149.6M km", context: "1 Astronomical Unit (AU)" },
    ],
    atmosphere: {
      summary:
        "Composed primarily of ionized plasma rather than a solid surface, structured into the photosphere, chromosphere, and outer corona.",
      composition: [
        { gas: "Hydrogen", percentage: "~73%" },
        { gas: "Helium", percentage: "~25%" },
        { gas: "Heavier elements (O, C, Ne, Fe)", percentage: "~2%" },
      ],
    },
    highlights: [
      "Light from the Sun takes approximately 8 minutes and 20 seconds to reach Earth.",
      "Its magnetic field flips polarity roughly every 11 years during the solar cycle.",
      "The solar corona is orders of magnitude hotter than the visible photosphere below it.",
    ],
    relatedMissionIds: ["jwst", "voyager"],
    source: {
      name: "NASA Solar System Exploration — Sun",
      url: "https://science.nasa.gov/sun/",
      lastUpdated: "2025-10-01",
    },
  },
  {
    id: "mercury",
    slug: "mercury",
    name: "Mercury",
    designation: "SOL-I",
    category: "terrestrial",
    orderFromSun: 1,
    tagline: "The smallest and innermost planet, scarred by ancient impacts.",
    summary:
      "Orbiting closest to the Sun, Mercury experiences extreme temperature swings between sunlit day and frozen night. Its oversized iron-rich core makes up most of its interior radius.",
    visual: {
      radius: 0.34,
      orbitRadius: 3.4,
      orbitSpeed: 0.56,
      axialTiltDeg: 0.03,
      color: "#9ca3af",
      accentColor: "#d1d5db",
      atmosphereColor: "#cbd5e1",
    },
    keyFacts: [
      { label: "Mean Radius", value: "2,439.7 km", context: "Slightly larger than Earth's Moon" },
      { label: "Orbital Period", value: "88 Earth days", context: "Fastest planetary orbit" },
      { label: "Mean Distance", value: "0.39 AU", context: "~57.9 million km from Sun" },
      { label: "Surface Temp Range", value: "-180 to 430 °C", context: "No thick atmosphere to retain heat" },
    ],
    atmosphere: {
      summary:
        "Mercury lacks a traditional atmosphere and instead possesses an ultra-thin surface-bound exosphere blasted by solar wind.",
      composition: [
        { gas: "Oxygen (exosphere)", percentage: "Trace" },
        { gas: "Sodium (exosphere)", percentage: "Trace" },
        { gas: "Hydrogen & Helium", percentage: "Trace" },
      ],
    },
    highlights: [
      "Permanently shadowed craters near Mercury's poles harbor water ice deposits.",
      "A single solar day on Mercury (sunrise to sunrise) lasts 176 Earth days.",
    ],
    relatedMissionIds: ["bepicolombo"],
    source: {
      name: "NASA Solar System Exploration — Mercury",
      url: "https://science.nasa.gov/mercury/",
      lastUpdated: "2025-10-01",
    },
  },
  {
    id: "venus",
    slug: "venus",
    name: "Venus",
    designation: "SOL-II",
    category: "terrestrial",
    orderFromSun: 2,
    tagline: "Earth's structural twin shrouded in a runaway greenhouse atmosphere.",
    summary:
      "Although similar in size and bulk density to Earth, Venus is wrapped in dense carbon dioxide and sulfuric acid clouds that trap heat, making it the hottest planet in the solar system.",
    visual: {
      radius: 0.52,
      orbitRadius: 4.8,
      orbitSpeed: 0.42,
      axialTiltDeg: 177.4,
      color: "#d9a066",
      accentColor: "#f3c892",
      atmosphereColor: "#e6b87d",
    },
    keyFacts: [
      { label: "Mean Radius", value: "6,051.8 km", context: "~95% of Earth's radius" },
      { label: "Orbital Period", value: "225 Earth days", context: "Retrograde axial rotation" },
      { label: "Mean Distance", value: "0.72 AU", context: "~108.2 million km from Sun" },
      { label: "Surface Temperature", value: "~465 °C", context: "Hotter than Mercury" },
    ],
    atmosphere: {
      summary:
        "Surface atmospheric pressure is roughly 92 times Earth's, equivalent to standing nearly 900 meters underwater on Earth.",
      composition: [
        { gas: "Carbon Dioxide", percentage: "~96.5%" },
        { gas: "Nitrogen", percentage: "~3.5%" },
        { gas: "Sulfur Dioxide & Clouds", percentage: "Trace" },
      ],
    },
    highlights: [
      "Venus rotates backward (retrograde) compared to most planets, so the Sun rises in the west.",
      "Its upper cloud decks super-rotate around the planet in about four Earth days.",
    ],
    relatedMissionIds: ["jwst"],
    source: {
      name: "NASA Solar System Exploration — Venus",
      url: "https://science.nasa.gov/venus/",
      lastUpdated: "2025-10-01",
    },
  },
  {
    id: "earth",
    slug: "earth",
    name: "Earth",
    designation: "SOL-III",
    category: "terrestrial",
    orderFromSun: 3,
    tagline: "An ocean world protected by a dynamic magnetosphere and nitrogen-oxygen air.",
    summary:
      "The third planet from the Sun is the only known world confirmed to host liquid surface oceans, active plate tectonics, and a biosphere.",
    visual: {
      radius: 0.56,
      orbitRadius: 6.4,
      orbitSpeed: 0.34,
      axialTiltDeg: 23.44,
      color: "#3b82f6",
      accentColor: "#70c8ff",
      atmosphereColor: "#60a5fa",
    },
    keyFacts: [
      { label: "Mean Radius", value: "6,371 km", context: "Largest terrestrial planet" },
      { label: "Orbital Period", value: "365.25 days", context: "Defines the Julian year" },
      { label: "Mean Distance", value: "1.00 AU", context: "~149.6 million km from Sun" },
      { label: "Surface Water", value: "~71%", context: "Liquid ocean coverage" },
    ],
    atmosphere: {
      summary:
        "A breathable nitrogen-oxygen envelope that moderates surface temperatures, blocks harmful ultraviolet radiation via ozone, and burns up most small meteoroids.",
      composition: [
        { gas: "Nitrogen", percentage: "78%" },
        { gas: "Oxygen", percentage: "21%" },
        { gas: "Argon, CO₂ & Water Vapor", percentage: "~1%" },
      ],
    },
    highlights: [
      "Earth's liquid outer core generates a magnetic field that deflects charged solar wind particles.",
      "Its relatively large Moon stabilizes Earth's 23.4° axial tilt over geological timescales.",
    ],
    relatedMissionIds: ["hubble", "artemis"],
    source: {
      name: "NASA Solar System Exploration — Earth",
      url: "https://science.nasa.gov/earth/",
      lastUpdated: "2025-10-01",
    },
  },
  {
    id: "mars",
    slug: "mars",
    name: "Mars",
    designation: "SOL-IV",
    category: "terrestrial",
    orderFromSun: 4,
    tagline: "A cold desert world preserving ancient river deltas and towering volcanoes.",
    summary:
      "Iron oxide dust gives Mars its rust-red hue. Robotic rovers and orbiters have uncovered compelling geological evidence that liquid water once flowed across its surface billions of years ago.",
    visual: {
      radius: 0.42,
      orbitRadius: 8.1,
      orbitSpeed: 0.27,
      axialTiltDeg: 25.19,
      color: "#d95d39",
      accentColor: "#f08a65",
      atmosphereColor: "#e07a5f",
    },
    keyFacts: [
      { label: "Mean Radius", value: "3,389.5 km", context: "~53% of Earth's radius" },
      { label: "Orbital Period", value: "687 Earth days", context: "1 Sol = 24h 39m" },
      { label: "Mean Distance", value: "1.52 AU", context: "~227.9 million km from Sun" },
      { label: "Tallest Volcano", value: "Olympus Mons", context: "~21.9 km high (nearly 2.5× Everest)" },
    ],
    atmosphere: {
      summary:
        "A thin carbon-dioxide atmosphere with less than 1% of Earth's surface pressure, unable to support stable liquid water on the surface today.",
      composition: [
        { gas: "Carbon Dioxide", percentage: "~95.3%" },
        { gas: "Nitrogen", percentage: "~2.6%" },
        { gas: "Argon", percentage: "~1.9%" },
      ],
    },
    highlights: [
      "Valles Marineris stretches over 4,000 km across the Martian equator.",
      "Mars has two small, irregularly shaped moons: Phobos and Deimos.",
    ],
    relatedMissionIds: ["curiosity", "perseverance"],
    source: {
      name: "NASA Solar System Exploration — Mars",
      url: "https://science.nasa.gov/mars/",
      lastUpdated: "2025-10-01",
    },
  },
  {
    id: "jupiter",
    slug: "jupiter",
    name: "Jupiter",
    designation: "SOL-V",
    category: "gas-giant",
    orderFromSun: 5,
    tagline: "The solar system's largest planet, sculpted by supersonic ammonia bands.",
    summary:
      "More massive than all other planets combined, Jupiter is a gas giant without a solid crust. Its Great Red Spot is a persistent anticyclonic storm larger than Earth.",
    visual: {
      radius: 1.12,
      orbitRadius: 10.8,
      orbitSpeed: 0.18,
      axialTiltDeg: 3.13,
      color: "#d4a373",
      accentColor: "#e9c496",
      atmosphereColor: "#f4a261",
    },
    keyFacts: [
      { label: "Mean Radius", value: "69,911 km", context: "~11× Earth's radius" },
      { label: "Orbital Period", value: "11.86 Earth yr", context: "Day lasts only ~9.9 hours" },
      { label: "Mean Distance", value: "5.20 AU", context: "~778.5 million km from Sun" },
      { label: "Known Moons", value: "95 confirmed", context: "Includes Io, Europa, Ganymede, Callisto" },
    ],
    atmosphere: {
      summary:
        "Deep layers of hydrogen and helium transition under immense pressure into liquid metallic hydrogen, generating the strongest planetary magnetic field in the solar system.",
      composition: [
        { gas: "Hydrogen", percentage: "~89.8%" },
        { gas: "Helium", percentage: "~10.2%" },
        { gas: "Methane, Ammonia & Water", percentage: "Trace" },
      ],
    },
    highlights: [
      "Europa, one of Jupiter's Galilean moons, likely conceals a global saltwater ocean beneath its icy shell.",
      "Jupiter's rapid 10-hour rotation visibly flattens its poles and drives banded jet streams.",
    ],
    relatedMissionIds: ["europa-clipper", "juice", "voyager"],
    source: {
      name: "NASA Solar System Exploration — Jupiter",
      url: "https://science.nasa.gov/jupiter/",
      lastUpdated: "2025-10-01",
    },
  },
  {
    id: "saturn",
    slug: "saturn",
    name: "Saturn",
    designation: "SOL-VI",
    category: "gas-giant",
    orderFromSun: 6,
    tagline: "A golden gas giant crowned by an expansive system of icy rings.",
    summary:
      "Saturn's dazzling rings span hundreds of thousands of kilometers yet are often only tens of meters thick. The planet's low mean density is lower than liquid water.",
    visual: {
      radius: 0.94,
      orbitRadius: 13.8,
      orbitSpeed: 0.13,
      axialTiltDeg: 26.73,
      color: "#e6c98a",
      accentColor: "#f5e0b5",
      atmosphereColor: "#f3d59b",
      hasRings: true,
      ringInner: 1.25,
      ringOuter: 2.15,
      ringColor: "#d8c39e",
    },
    keyFacts: [
      { label: "Mean Radius", value: "58,232 km", context: "~9.1× Earth's radius" },
      { label: "Orbital Period", value: "29.45 Earth yr", context: "10.7-hour rotation period" },
      { label: "Mean Distance", value: "9.58 AU", context: "~1.43 billion km from Sun" },
      { label: "Ring Span", value: "~282,000 km", context: "Water-ice and rocky particles" },
    ],
    atmosphere: {
      summary:
        "Predominantly hydrogen and helium with upper ammonia haze and a persistent hexagonal jet stream circling its north pole.",
      composition: [
        { gas: "Hydrogen", percentage: "~96.3%" },
        { gas: "Helium", percentage: "~3.25%" },
        { gas: "Methane & Ammonia", percentage: "Trace" },
      ],
    },
    highlights: [
      "Titan, Saturn's largest moon, has a dense nitrogen atmosphere and liquid methane/ethane lakes.",
      "Enceladus vents plumes of water vapor and organic molecules from a subsurface ocean.",
    ],
    relatedMissionIds: ["cassini", "voyager"],
    source: {
      name: "NASA Solar System Exploration — Saturn",
      url: "https://science.nasa.gov/saturn/",
      lastUpdated: "2025-10-01",
    },
  },
  {
    id: "uranus",
    slug: "uranus",
    name: "Uranus",
    designation: "SOL-VII",
    category: "ice-giant",
    orderFromSun: 7,
    tagline: "An ice giant rotating nearly on its side with faint vertical rings.",
    summary:
      "Uranus orbits the Sun tipped at nearly 98 degrees, likely due to a cataclysmic early impact. Methane in its upper atmosphere absorbs red light, giving it a serene cyan-blue color.",
    visual: {
      radius: 0.72,
      orbitRadius: 16.5,
      orbitSpeed: 0.09,
      axialTiltDeg: 97.77,
      color: "#7dd3fc",
      accentColor: "#bae6fd",
      atmosphereColor: "#67e8f9",
      hasRings: true,
      ringInner: 0.92,
      ringOuter: 1.25,
      ringColor: "#94a3b8",
    },
    keyFacts: [
      { label: "Mean Radius", value: "25,362 km", context: "~4× Earth's radius" },
      { label: "Orbital Period", value: "84 Earth years", context: "42-year polar summers/winters" },
      { label: "Mean Distance", value: "19.2 AU", context: "~2.87 billion km from Sun" },
      { label: "Axial Tilt", value: "97.77°", context: "Rolls along its orbital plane" },
    ],
    atmosphere: {
      summary:
        "Above a dense mantle of water, ammonia, and methane 'ices' sits a cold hydrogen-helium atmosphere reaching temperatures near -224 °C.",
      composition: [
        { gas: "Hydrogen", percentage: "~82.5%" },
        { gas: "Helium", percentage: "~15.2%" },
        { gas: "Methane", percentage: "~2.3%" },
      ],
    },
    highlights: [
      "Voyager 2 remains the only spacecraft to have flown past Uranus (January 1986).",
      "Its 28 known moons are named after characters from Shakespeare and Alexander Pope.",
    ],
    relatedMissionIds: ["voyager", "jwst"],
    source: {
      name: "NASA Solar System Exploration — Uranus",
      url: "https://science.nasa.gov/uranus/",
      lastUpdated: "2025-10-01",
    },
  },
  {
    id: "neptune",
    slug: "neptune",
    name: "Neptune",
    designation: "SOL-VIII",
    category: "ice-giant",
    orderFromSun: 8,
    tagline: "The outermost major planet, whipped by the fastest winds in the solar system.",
    summary:
      "Discovered through mathematical prediction before it was observed in a telescope, Neptune is a dark, frigid ice giant with supersonic storms exceeding 2,000 km/h.",
    visual: {
      radius: 0.7,
      orbitRadius: 19.0,
      orbitSpeed: 0.065,
      axialTiltDeg: 28.32,
      color: "#4f7cff",
      accentColor: "#93c5fd",
      atmosphereColor: "#3b82f6",
    },
    keyFacts: [
      { label: "Mean Radius", value: "24,622 km", context: "~3.9× Earth's radius" },
      { label: "Orbital Period", value: "164.8 Earth yr", context: "Completed 1st orbit since 1846 in 2011" },
      { label: "Mean Distance", value: "30.05 AU", context: "~4.5 billion km from Sun" },
      { label: "Peak Winds", value: "~2,100 km/h", context: "Fastest planetary winds known" },
    ],
    atmosphere: {
      summary:
        "Hydrogen, helium, and methane clouds driven by strong internal heat radiation, producing transient dark vortices and bright high-altitude methane-ice cirrus.",
      composition: [
        { gas: "Hydrogen", percentage: "~80%" },
        { gas: "Helium", percentage: "~19%" },
        { gas: "Methane", percentage: "~1.5%" },
      ],
    },
    highlights: [
      "Triton, Neptune's largest moon, orbits in reverse and erupts nitrogen-gas geysers.",
      "Neptune's gravity sculpts the orbits of icy bodies in the Kuiper Belt beyond it.",
    ],
    relatedMissionIds: ["voyager", "jwst"],
    source: {
      name: "NASA Solar System Exploration — Neptune",
      url: "https://science.nasa.gov/neptune/",
      lastUpdated: "2025-10-01",
    },
  },
];

export function getCelestialBodyBySlug(slug: string): CelestialBody | undefined {
  return CELESTIAL_BODIES.find((body) => body.slug === slug);
}
