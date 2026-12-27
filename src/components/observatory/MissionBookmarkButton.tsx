"use client";

import { useState } from "react";
import { Bookmark } from "lucide-react";
import { useObservatory } from "./ObservatoryProvider";

export function MissionBookmarkButton({ missionSlug }: { missionSlug: string }) {
  const { isMissionSaved, toggleSaveMission } = useObservatory();
  const [busy, setBusy] = useState(false);

  const saved = isMissionSaved(missionSlug);

  const handleClick = async () => {
    setBusy(true);
    await toggleSaveMission(missionSlug);
    setBusy(false);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy}
      aria-pressed={saved}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-mono-hud uppercase tracking-[0.14em] transition-colors cursor-pointer disabled:opacity-50 ${
        saved
          ? "bg-[#A78BFA]/20 border border-[#A78BFA] text-[#DCE7F5]"
          : "border border-[#DCE7F5]/15 bg-[#070B16]/60 text-[#91A1B8] hover:text-[#DCE7F5] hover:border-[#A78BFA]/50"
      }`}
    >
      <Bookmark className="h-3 w-3 text-[#A78BFA]" aria-hidden="true" />
      <span>{saved ? "Bookmarked" : "Bookmark"}</span>
    </button>
  );
}
