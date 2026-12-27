"use client";

import { useState } from "react";
import { Bookmark, CheckCircle2, Compass } from "lucide-react";
import { useObservatory } from "./ObservatoryProvider";
import type { ObjectType } from "@/types/database";

export function ObjectActionBar({
  objectType,
  objectSlug,
  compact = false,
}: {
  objectType: ObjectType;
  objectSlug: string;
  compact?: boolean;
}) {
  const {
    isObjectSaved,
    isObjectExplored,
    toggleSaveObject,
    markExplored,
  } = useObservatory();

  const [busy, setBusy] = useState<"save" | "explore" | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const saved = isObjectSaved(objectType, objectSlug);
  const explored = isObjectExplored(objectType, objectSlug);

  const handleSave = async () => {
    setBusy("save");
    setFeedback(null);
    const res = await toggleSaveObject(objectType, objectSlug);
    setBusy(null);
    if (!res.ok && res.error) {
      setFeedback(res.error);
    }
  };

  const handleExplore = async () => {
    setBusy("explore");
    setFeedback(null);
    const res = await markExplored(objectType, objectSlug);
    setBusy(null);
    if (res.ok) {
      setFeedback("Logged in MY OBSERVATORY.");
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  return (
    <div className="space-y-2">
      <div className={`flex flex-wrap gap-2 ${compact ? "" : "pt-1"}`}>
        <button
          type="button"
          onClick={handleSave}
          disabled={busy !== null}
          aria-pressed={saved}
          className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-mono-hud uppercase tracking-[0.14em] transition-colors cursor-pointer disabled:opacity-50 ${
            saved
              ? "bg-[#A78BFA]/20 border border-[#A78BFA] text-[#DCE7F5]"
              : "observatory-glass text-[#DCE7F5] hover:border-[#A78BFA]/55"
          }`}
        >
          <Bookmark className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
          <span>{saved ? "Saved" : "Save to Observatory"}</span>
        </button>

        <button
          type="button"
          onClick={handleExplore}
          disabled={busy !== null}
          aria-pressed={explored}
          className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-mono-hud uppercase tracking-[0.14em] transition-colors cursor-pointer disabled:opacity-50 ${
            explored
              ? "bg-[#70D6B0]/20 border border-[#70D6B0] text-[#DCE7F5]"
              : "observatory-glass text-[#DCE7F5] hover:border-[#70D6B0]/55"
          }`}
        >
          {explored ? (
            <CheckCircle2 className="h-3.5 w-3.5 text-[#70D6B0]" aria-hidden="true" />
          ) : (
            <Compass className="h-3.5 w-3.5 text-[#70D6B0]" aria-hidden="true" />
          )}
          <span>{explored ? "Explored" : "Mark as Explored"}</span>
        </button>
      </div>

      {feedback && (
        <p role="status" className="text-[11px] font-mono-hud text-[#91A1B8]">
          {feedback}
        </p>
      )}
    </div>
  );
}
