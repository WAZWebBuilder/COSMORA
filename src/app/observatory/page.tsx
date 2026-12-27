import type { Metadata } from "next";
import { MyObservatoryDashboard } from "@/components/observatory/MyObservatoryDashboard";

export const metadata: Metadata = {
  title: "MY OBSERVATORY — COSMORA",
  description:
    "Your personal space research console for saved planets, bookmarked missions, exploration progress, and observation notes.",
};

export default function ObservatoryPage() {
  return (
    <main className="flex-1">
      <MyObservatoryDashboard />
    </main>
  );
}
