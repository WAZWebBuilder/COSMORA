import type { Metadata } from "next";
import { FrontierRecordsView } from "@/components/frontier/FrontierRecordsView";

export const metadata: Metadata = {
  title: "COSMIC FRONTIER Records — COSMORA",
  description:
    "Personal Cosmic Frontier gameplay statistics, discovered sectors, and transformation event history.",
};

export default function FrontierRecordsPage() {
  return (
    <main className="flex-1">
      <FrontierRecordsView />
    </main>
  );
}
