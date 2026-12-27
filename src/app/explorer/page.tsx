import type { Metadata } from "next";
import { SolarSystemExplorer } from "@/components/explorer/SolarSystemExplorer";

export const metadata: Metadata = {
  title: "Solar System Explorer — COSMORA",
  description:
    "Interactive 3D solar system explorer featuring the Sun and eight planets with accessible controls and telemetry.",
};

export default function ExplorerPage() {
  return (
    <main className="flex-1">
      <SolarSystemExplorer />
    </main>
  );
}
