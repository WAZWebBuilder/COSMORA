"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Award,
  Bookmark,
  CheckCircle2,
  Compass,
  Edit3,
  Lock,
  LogOut,
  NotebookPen,
  Plus,
  Trash2,
} from "lucide-react";
import { useObservatory } from "./ObservatoryProvider";
import { CELESTIAL_BODIES } from "@/data/planets";
import { SPACE_MISSIONS } from "@/data/missions";
import { ACHIEVEMENT_RULES } from "@/data/achievements";
import type { ObjectType } from "@/types/database";

export function MyObservatoryDashboard() {
  const {
    supabaseConfigured,
    loading,
    user,
    profile,
    savedObjects,
    savedMissions,
    explorationHistory,
    notes,
    achievements,
    toggleSaveObject,
    toggleSaveMission,
    addNote,
    updateNote,
    deleteNote,
    signOut,
  } = useObservatory();

  // New note form state
  const [noteSlug, setNoteSlug] = useState("earth");
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [noteSaving, setNoteSaving] = useState(false);
  const [noteError, setNoteError] = useState<string | null>(null);

  // Edit note state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editBody, setEditBody] = useState("");

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-6 pt-32 pb-20">
        <div className="rounded-2xl observatory-glass p-8 text-center text-xs font-mono-hud uppercase tracking-[0.18em] text-[#70C8FF]">
          Loading MY OBSERVATORY telemetry...
        </div>
      </div>
    );
  }

  if (!supabaseConfigured) {
    return (
      <div className="mx-auto max-w-2xl px-6 pt-32 pb-20">
        <div className="rounded-2xl observatory-glass p-8 space-y-4">
          <p className="text-xs font-mono-hud uppercase tracking-[0.18em] text-[#F5C978]">
            Supabase Configuration Required
          </p>
          <h1 className="font-display text-3xl font-bold text-[#DCE7F5]">
            MY OBSERVATORY
          </h1>
          <p className="text-sm text-[#91A1B8] leading-relaxed">
            Personal accounts, saved planets, mission bookmarks, and observation
            notes are powered by Supabase Auth and PostgreSQL. Add{" "}
            <code className="text-[#DCE7F5]">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code className="text-[#DCE7F5]">
              NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
            </code>{" "}
            to <code className="text-[#DCE7F5]">.env.local</code> and apply the
            migration in{" "}
            <code className="text-[#DCE7F5]">supabase/migrations/</code>.
          </p>
          <Link
            href="/explorer"
            className="inline-flex items-center gap-2 rounded-full bg-[#70C8FF]/15 border border-[#70C8FF]/50 px-5 py-2.5 text-xs font-mono-hud uppercase tracking-[0.16em] text-[#DCE7F5]"
          >
            <Compass className="h-3.5 w-3.5" />
            <span>Continue Public Exploration</span>
          </Link>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-6 pt-32 pb-20">
        <div className="rounded-2xl observatory-glass p-8 space-y-5 text-center">
          <p className="text-xs font-mono-hud uppercase tracking-[0.18em] text-[#70C8FF]">
            Protected Console
          </p>
          <h1 className="font-display text-3xl font-bold text-[#DCE7F5]">
            Sign in to MY OBSERVATORY
          </h1>
          <p className="text-sm text-[#91A1B8] leading-relaxed">
            Keep a persistent research log of favorite planets, bookmarked
            space missions, exploration progress, and personal notes.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/login"
              className="rounded-full bg-[#70C8FF]/20 border border-[#70C8FF]/60 px-6 py-2.5 text-xs font-mono-hud uppercase tracking-[0.16em] text-[#DCE7F5] hover:bg-[#70C8FF]/30"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="rounded-full observatory-glass px-6 py-2.5 text-xs font-mono-hud uppercase tracking-[0.16em] text-[#DCE7F5] hover:border-[#A78BFA]/60"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const displayName =
    profile?.username || user.email?.split("@")[0] || "Observer";

  const exploredPlanetsCount = explorationHistory.filter(
    (h) => h.object_type === "planet"
  ).length;
  const progressPercent = Math.min(
    100,
    Math.round((exploredPlanetsCount / 8) * 100)
  );

  const earnedSlugs = new Set(achievements.map((a) => a.achievement_slug));

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    setNoteError(null);
    const body = CELESTIAL_BODIES.find((b) => b.slug === noteSlug);
    const objectType: ObjectType = body?.category === "star" ? "star" : "planet";

    setNoteSaving(true);
    const res = await addNote(objectType, noteSlug, noteTitle, noteBody);
    setNoteSaving(false);

    if (!res.ok) {
      setNoteError(res.error || "Could not save note.");
      return;
    }
    setNoteTitle("");
    setNoteBody("");
  };

  const handleSaveEdit = async (id: string) => {
    const res = await updateNote(id, editTitle, editBody);
    if (res.ok) {
      setEditingId(null);
    } else {
      setNoteError(res.error || "Could not update note.");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-6 pt-28 pb-20 space-y-10">
      {/* Welcome & Progress */}
      <header className="rounded-2xl observatory-glass p-6 sm:p-8 flex flex-wrap items-center justify-between gap-6">
        <div className="space-y-2">
          <p className="text-xs font-mono-hud uppercase tracking-[0.2em] text-[#70C8FF]">
            MY OBSERVATORY // Personal Research Console
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#DCE7F5]">
            Welcome back, {displayName}
          </h1>
          <p className="text-sm text-[#91A1B8]">
            {exploredPlanetsCount} of 8 planets surveyed · {savedObjects.length}{" "}
            saved objects · {savedMissions.length} bookmarked missions
          </p>
        </div>

        <div className="flex flex-col items-start sm:items-end gap-3 min-w-[220px]">
          <div className="w-full space-y-1.5">
            <div className="flex justify-between text-[11px] font-mono-hud uppercase tracking-[0.14em] text-[#91A1B8]">
              <span>Planetary Survey</span>
              <span className="text-[#70C8FF]">{progressPercent}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#070B16] overflow-hidden border border-[#DCE7F5]/10">
              <div
                className="h-full bg-gradient-to-r from-[#70C8FF] to-[#A78BFA] transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center gap-2 rounded-full border border-[#DCE7F5]/15 px-4 py-1.5 text-xs font-mono-hud uppercase tracking-[0.14em] text-[#91A1B8] hover:text-[#DCE7F5] hover:border-[#DCE7F5]/35 transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* Saved Objects & Bookmarked Missions */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Saved Celestial Objects */}
        <div className="lg:col-span-6 rounded-2xl observatory-glass p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#DCE7F5]">
              Favorite Celestial Objects
            </h2>
            <Link
              href="/explorer"
              className="text-xs font-mono-hud text-[#70C8FF] hover:underline"
            >
              Explore 3D →
            </Link>
          </div>

          {savedObjects.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#DCE7F5]/15 p-5 text-sm text-[#91A1B8]">
              No saved celestial objects yet. Open the{" "}
              <Link href="/explorer" className="text-[#70C8FF] hover:underline">
                Solar System Explorer
              </Link>{" "}
              or any planet profile to save your favorites.
            </div>
          ) : (
            <ul className="space-y-2.5">
              {savedObjects.map((item) => {
                const body = CELESTIAL_BODIES.find((b) => b.slug === item.object_slug);
                return (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl bg-[#070B16]/65 border border-[#DCE7F5]/10 px-4 py-3"
                  >
                    <Link
                      href={`/planets/${item.object_slug}`}
                      className="flex items-center gap-3 hover:text-[#70C8FF] transition-colors"
                    >
                      <span
                        aria-hidden="true"
                        className="h-4 w-4 rounded-full"
                        style={{ backgroundColor: body?.visual.color || "#70C8FF" }}
                      />
                      <span className="font-medium text-sm text-[#DCE7F5]">
                        {body?.name || item.object_slug}
                      </span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleSaveObject(item.object_type, item.object_slug)}
                      aria-label={`Remove ${body?.name || item.object_slug} from favorites`}
                      className="text-xs font-mono-hud text-[#91A1B8] hover:text-[#F5C978] cursor-pointer"
                    >
                      Remove
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Bookmarked Missions */}
        <div className="lg:col-span-6 rounded-2xl observatory-glass p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#DCE7F5]">
              Bookmarked Missions
            </h2>
            <Link
              href="/missions"
              className="text-xs font-mono-hud text-[#A78BFA] hover:underline"
            >
              Browse Missions →
            </Link>
          </div>

          {savedMissions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#DCE7F5]/15 p-5 text-sm text-[#91A1B8]">
              No bookmarked missions yet. Visit{" "}
              <Link href="/missions" className="text-[#A78BFA] hover:underline">
                Missions &amp; Discoveries
              </Link>{" "}
              to bookmark spacecraft campaigns.
            </div>
          ) : (
            <ul className="space-y-2.5">
              {savedMissions.map((item) => {
                const mission = SPACE_MISSIONS.find((m) => m.id === item.mission_slug);
                return (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl bg-[#070B16]/65 border border-[#DCE7F5]/10 px-4 py-3"
                  >
                    <div className="flex items-center gap-2.5">
                      <Bookmark className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
                      <Link
                        href="/missions"
                        className="text-sm font-medium text-[#DCE7F5] hover:text-[#A78BFA]"
                      >
                        {mission?.name || item.mission_slug}
                      </Link>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSaveMission(item.mission_slug)}
                      aria-label={`Remove ${mission?.name || item.mission_slug} bookmark`}
                      className="text-xs font-mono-hud text-[#91A1B8] hover:text-[#F5C978] cursor-pointer"
                    >
                      Remove
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      {/* Recently Explored + Achievements */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-2xl observatory-glass p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#DCE7F5]">
            Recently Explored
          </h2>
          {explorationHistory.length === 0 ? (
            <p className="text-sm text-[#91A1B8]">
              Start with any planet profile and click{" "}
              <span className="text-[#DCE7F5]">Mark as Explored</span> to track
              your journey.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {explorationHistory.slice(0, 6).map((item) => {
                const body = CELESTIAL_BODIES.find((b) => b.slug === item.object_slug);
                return (
                  <li
                    key={item.id}
                    className="flex items-center justify-between rounded-xl bg-[#070B16]/65 border border-[#DCE7F5]/10 px-4 py-2.5 text-xs"
                  >
                    <Link
                      href={`/planets/${item.object_slug}`}
                      className="font-medium text-sm text-[#DCE7F5] hover:text-[#70C8FF]"
                    >
                      {body?.name || item.object_slug}
                    </Link>
                    <span className="font-mono-hud text-[#91A1B8]">
                      {item.visit_count} {item.visit_count === 1 ? "visit" : "visits"}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="lg:col-span-7 rounded-2xl observatory-glass p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-[#70D6B0]" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-[#DCE7F5]">
              Observatory Achievements
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {ACHIEVEMENT_RULES.map((rule) => {
              const earned = earnedSlugs.has(rule.slug);
              return (
                <div
                  key={rule.slug}
                  className={`rounded-xl border p-4 space-y-1.5 ${
                    earned
                      ? "border-[#70D6B0]/50 bg-[#70D6B0]/10"
                      : "border-[#DCE7F5]/10 bg-[#070B16]/55 opacity-75"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-[#DCE7F5]">
                      {rule.title}
                    </span>
                    {earned ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono-hud uppercase text-[#70D6B0]">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Earned
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono-hud uppercase text-[#91A1B8]">
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        Locked
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#91A1B8] leading-relaxed">
                    {rule.description}
                  </p>
                  <p className="text-[10px] font-mono-hud uppercase tracking-[0.12em] text-[#70C8FF]">
                    {rule.criteriaLabel}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Observation Journal */}
      <section className="rounded-2xl observatory-glass p-6 space-y-6">
        <div className="flex items-center gap-2.5">
          <NotebookPen className="h-5 w-5 text-[#70C8FF]" aria-hidden="true" />
          <h2 className="font-display text-2xl font-bold text-[#DCE7F5]">
            Personal Observation Journal
          </h2>
        </div>

        <form onSubmit={handleCreateNote} className="grid gap-4 md:grid-cols-12 items-start">
          <div className="md:col-span-3 space-y-1.5">
            <label
              htmlFor="note-object"
              className="block text-[11px] font-mono-hud uppercase tracking-[0.14em] text-[#91A1B8]"
            >
              Celestial Body
            </label>
            <select
              id="note-object"
              value={noteSlug}
              onChange={(e) => setNoteSlug(e.target.value)}
              className="w-full rounded-xl bg-[#070B16] border border-[#DCE7F5]/15 px-3 py-2.5 text-sm text-[#DCE7F5]"
            >
              {CELESTIAL_BODIES.map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4 space-y-1.5">
            <label
              htmlFor="note-title"
              className="block text-[11px] font-mono-hud uppercase tracking-[0.14em] text-[#91A1B8]"
            >
              Note Title
            </label>
            <input
              id="note-title"
              type="text"
              required
              maxLength={120}
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="e.g., Saturn Cassini Division"
              className="w-full rounded-xl bg-[#070B16] border border-[#DCE7F5]/15 px-3.5 py-2.5 text-sm text-[#DCE7F5]"
            />
          </div>

          <div className="md:col-span-5 space-y-1.5">
            <label
              htmlFor="note-body"
              className="block text-[11px] font-mono-hud uppercase tracking-[0.14em] text-[#91A1B8]"
            >
              Observation
            </label>
            <div className="flex gap-2">
              <input
                id="note-body"
                type="text"
                required
                maxLength={2000}
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                placeholder="Record surface details, questions, or telemetry..."
                className="flex-1 rounded-xl bg-[#070B16] border border-[#DCE7F5]/15 px-3.5 py-2.5 text-sm text-[#DCE7F5]"
              />
              <button
                type="submit"
                disabled={noteSaving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#70C8FF]/20 border border-[#70C8FF]/55 px-4 py-2.5 text-xs font-mono-hud uppercase tracking-[0.14em] text-[#DCE7F5] hover:bg-[#70C8FF]/30 disabled:opacity-50 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{noteSaving ? "Saving" : "Add"}</span>
              </button>
            </div>
          </div>
        </form>

        {noteError && (
          <p role="alert" className="text-xs text-[#F5C978]">
            {noteError}
          </p>
        )}

        {notes.length === 0 ? (
          <p className="text-sm text-[#91A1B8]">
            No observation notes yet. Use the form above to record your first
            observatory entry.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {notes.map((note) => {
              const isEditing = editingId === note.id;
              const body = CELESTIAL_BODIES.find((b) => b.slug === note.object_slug);

              return (
                <article
                  key={note.id}
                  className="rounded-xl bg-[#070B16]/65 border border-[#DCE7F5]/12 p-4 space-y-3"
                >
                  {isEditing ? (
                    <div className="space-y-2.5">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        aria-label="Edit note title"
                        className="w-full rounded-lg bg-[#10182A] border border-[#DCE7F5]/20 px-3 py-1.5 text-sm text-[#DCE7F5]"
                      />
                      <textarea
                        rows={3}
                        value={editBody}
                        onChange={(e) => setEditBody(e.target.value)}
                        aria-label="Edit note body"
                        className="w-full rounded-lg bg-[#10182A] border border-[#DCE7F5]/20 px-3 py-1.5 text-sm text-[#DCE7F5]"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(note.id)}
                          className="rounded-full bg-[#70D6B0]/20 border border-[#70D6B0]/50 px-3.5 py-1 text-xs font-mono-hud text-[#DCE7F5] cursor-pointer"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded-full border border-[#DCE7F5]/15 px-3.5 py-1 text-xs font-mono-hud text-[#91A1B8] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="text-[10px] font-mono-hud uppercase tracking-[0.16em] text-[#70C8FF]">
                            {body?.name || note.object_slug}
                          </span>
                          <h3 className="font-display text-lg font-bold text-[#DCE7F5]">
                            {note.title}
                          </h3>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(note.id);
                              setEditTitle(note.title);
                              setEditBody(note.body);
                            }}
                            aria-label={`Edit note ${note.title}`}
                            className="rounded-full p-1.5 text-[#91A1B8] hover:text-[#DCE7F5] hover:bg-white/10 cursor-pointer"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteNote(note.id)}
                            aria-label={`Delete note ${note.title}`}
                            className="rounded-full p-1.5 text-[#91A1B8] hover:text-[#F5C978] hover:bg-white/10 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-[#91A1B8] whitespace-pre-wrap leading-relaxed">
                        {note.body}
                      </p>
                    </>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
