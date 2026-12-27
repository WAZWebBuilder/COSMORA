import type { Metadata } from "next";
import { CosmicFrontierGame } from "@/components/frontier/CosmicFrontierGame";

export const metadata: Metadata = {
  title: "COSMIC FRONTIER — COSMORA",
  description:
    "Pilot a futuristic exploration rocket through endless procedurally generated galaxies with fictional Cosmic Pulse arcade interactions.",
};

export default function FrontierPage() {
  return <CosmicFrontierGame />;
}
