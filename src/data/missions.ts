import { SpaceMission } from "@/types/astronomy";

export const SPACE_MISSIONS: SpaceMission[] = [
  {
    id: "voyager",
    name: "Voyager 1 & 2",
    agency: "NASA / JPL",
    status: "Active",
    launchDate: "1977-08-20",
    timeframeLabel: "1977 — Present (Interstellar)",
    target: "Outer Planets & Interstellar Medium",
    objective: "Grand Tour of Jupiter, Saturn, Uranus, and Neptune, followed by heliopause exploration.",
    summary:
      "Launched in 1977, Voyager 1 and Voyager 2 delivered the first close-up portraits of the outer giant planets and are now the only human-made spacecraft operating in interstellar space.",
    keyDiscoveryOrMilestone:
      "Discovered active volcanism on Jupiter's moon Io and crossed the heliopause into interstellar space (Voyager 1 in 2012, Voyager 2 in 2018).",
    source: {
      name: "NASA Jet Propulsion Laboratory — Voyager",
      url: "https://science.nasa.gov/mission/voyager/",
      lastUpdated: "2025-10-01",
    },
  },
  {
    id: "hubble",
    name: "Hubble Space Telescope",
    agency: "NASA / ESA",
    status: "Active",
    launchDate: "1990-04-24",
    timeframeLabel: "1990 — Present (LEO)",
    target: "Deep Space & Planetary Atmospheres",
    objective: "High-resolution ultraviolet, visible, and near-infrared astronomical observations above Earth's atmosphere.",
    summary:
      "Operating in low Earth orbit for over three decades, Hubble transformed cosmology by pinning down the expansion rate of the universe and imaging galaxies billions of light-years away.",
    keyDiscoveryOrMilestone:
      "Captured the Hubble Deep Field and provided key evidence for the accelerating expansion of the universe.",
    source: {
      name: "NASA — Hubble Space Telescope",
      url: "https://science.nasa.gov/mission/hubble/",
      lastUpdated: "2025-10-01",
    },
  },
  {
    id: "cassini",
    name: "Cassini–Huygens",
    agency: "NASA / ESA / ASI",
    status: "Historical",
    launchDate: "1997-10-15",
    timeframeLabel: "1997 — 2017 (Completed)",
    target: "Saturn System & Titan",
    objective: "Long-term orbital study of Saturn, its rings, magnetosphere, and icy moons.",
    summary:
      "Cassini orbited Saturn for 13 years while ESA's Huygens probe landed on Titan in 2005—the first landing in the outer solar system.",
    keyDiscoveryOrMilestone:
      "Detected water-ice plumes erupting from Enceladus's south pole and mapped hydrocarbon seas on Titan.",
    source: {
      name: "NASA Science — Cassini",
      url: "https://science.nasa.gov/mission/cassini/",
      lastUpdated: "2025-10-01",
    },
  },
  {
    id: "curiosity",
    name: "Mars Science Laboratory (Curiosity)",
    agency: "NASA / JPL",
    status: "Active",
    launchDate: "2011-11-26",
    timeframeLabel: "2012 Landing — Present",
    target: "Mars (Gale Crater)",
    objective: "Assess whether ancient Mars ever had environmental conditions capable of supporting microbial life.",
    summary:
      "Nuclear-powered rover exploring Mount Sharp inside Gale Crater, analyzing rock chemistry and Martian climate history.",
    keyDiscoveryOrMilestone:
      "Confirmed that Gale Crater once held a long-lived freshwater lake and organic carbon molecules.",
    source: {
      name: "NASA Mars Exploration — Curiosity",
      url: "https://science.nasa.gov/mission/msl-curiosity/",
      lastUpdated: "2025-10-01",
    },
  },
  {
    id: "bepicolombo",
    name: "BepiColombo",
    agency: "ESA / JAXA",
    status: "Active",
    launchDate: "2018-10-20",
    timeframeLabel: "2018 — Cruise to Mercury",
    target: "Mercury",
    objective: "Dual-orbiter mission to study Mercury's interior structure, magnetic field, and exosphere.",
    summary:
      "Using solar-electric propulsion and planetary gravity assists, BepiColombo is en route to enter Mercury orbit with two dedicated science orbiters.",
    keyDiscoveryOrMilestone:
      "Completed multiple close Mercury flybys capturing high-resolution crater and magnetospheric data during cruise.",
    source: {
      name: "ESA — BepiColombo Mission",
      url: "https://www.esa.int/Science_Exploration/Space_Science/BepiColombo",
      lastUpdated: "2025-10-01",
    },
  },
  {
    id: "perseverance",
    name: "Mars 2020 (Perseverance & Ingenuity)",
    agency: "NASA / JPL",
    status: "Active",
    launchDate: "2020-07-30",
    timeframeLabel: "2021 Landing — Present",
    target: "Mars (Jezero Crater)",
    objective: "Search for signs of ancient biosignatures and cache core samples for potential return.",
    summary:
      "Exploring an ancient river delta in Jezero Crater, Perseverance also carried the Ingenuity helicopter, which achieved the first powered, controlled flights on another planet.",
    keyDiscoveryOrMilestone:
      "Ingenuity completed 72 flights in the thin Martian atmosphere; Perseverance has sealed dozens of rock and regolith cores.",
    source: {
      name: "NASA Science — Perseverance",
      url: "https://science.nasa.gov/mission/mars-2020-perseverance/",
      lastUpdated: "2025-10-01",
    },
  },
  {
    id: "jwst",
    name: "James Webb Space Telescope",
    agency: "NASA / ESA / CSA",
    status: "Active",
    launchDate: "2021-12-25",
    timeframeLabel: "2021 — Present (Sun–Earth L2)",
    target: "Early Universe, Exoplanets & Outer Planets",
    objective: "Infrared observatory peering through cosmic dust to study the first galaxies and planetary atmospheres.",
    summary:
      "Stationed 1.5 million km from Earth at Lagrange Point L2, Webb's 6.5-meter segmented gold-coated mirror resolves faint infrared light from cosmic dawn.",
    keyDiscoveryOrMilestone:
      "Detected carbon dioxide and methane in exoplanet atmospheres and imaged galaxies formed within a few hundred million years of the Big Bang.",
    source: {
      name: "NASA — James Webb Space Telescope",
      url: "https://science.nasa.gov/mission/webb/",
      lastUpdated: "2025-10-01",
    },
  },
  {
    id: "juice",
    name: "JUICE (Jupiter Icy Moons Explorer)",
    agency: "ESA",
    status: "Active",
    launchDate: "2023-04-14",
    timeframeLabel: "2023 — En Route to Jupiter",
    target: "Ganymede, Callisto, and Europa",
    objective: "Characterize the subsurface oceans and habitability potential of Jupiter's icy Galilean moons.",
    summary:
      "ESA's flagship outer-system mission will perform multiple flybys of Callisto and Europa before entering orbit around Ganymede—the only moon known to generate its own magnetic field.",
    keyDiscoveryOrMilestone:
      "Executed a historic lunar-Earth double gravity assist in 2024 on its trajectory toward the Jovian system.",
    source: {
      name: "ESA — JUICE Mission",
      url: "https://www.esa.int/Science_Exploration/Space_Science/Juice",
      lastUpdated: "2025-10-01",
    },
  },
  {
    id: "europa-clipper",
    name: "Europa Clipper",
    agency: "NASA / JPL",
    status: "Active",
    launchDate: "2024-10-14",
    timeframeLabel: "2024 — En Route to Jupiter",
    target: "Jupiter's Moon Europa",
    objective: "Determine whether Europa's subsurface saltwater ocean harbors conditions suitable for life.",
    summary:
      "Equipped with ice-penetrating radar, spectrometers, and magnetometers, Europa Clipper will conduct dozens of close flybys of Europa from a radiation-minimizing orbit around Jupiter.",
    keyDiscoveryOrMilestone:
      "Successfully launched in October 2024 on a trajectory utilizing Mars and Earth gravity assists to reach Jupiter in 2030.",
    source: {
      name: "NASA Science — Europa Clipper",
      url: "https://science.nasa.gov/mission/europa-clipper/",
      lastUpdated: "2025-10-01",
    },
  },
  {
    id: "artemis",
    name: "Artemis Program",
    agency: "NASA & International Partners",
    status: "Upcoming",
    launchDate: "2022-11-16",
    timeframeLabel: "2022 — Ongoing Campaign",
    target: "Moon (Lunar South Pole)",
    objective: "Establish sustainable human presence on and around the Moon to prepare for future crewed Mars missions.",
    summary:
      "Following the uncrewed Artemis I flight test around the Moon, upcoming Artemis missions will return astronauts to lunar orbit and the lunar south pole.",
    keyDiscoveryOrMilestone:
      "Artemis I completed a 25.5-day distant retrograde lunar flight test, validating the Orion spacecraft and SLS rocket.",
    source: {
      name: "NASA — Artemis",
      url: "https://www.nasa.gov/humans-in-space/artemis/",
      lastUpdated: "2025-10-01",
    },
  },
];
