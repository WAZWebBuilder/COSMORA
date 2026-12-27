"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { X } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { getSupabaseEnv } from "@/lib/supabase/config";
import type {
  ExplorationHistoryRow,
  ObjectType,
  ObservationNoteRow,
  ProfileRow,
  SavedMissionRow,
  SavedObjectRow,
  UserAchievementRow,
} from "@/types/database";

interface PendingAction {
  kind: "save_object" | "save_mission" | "mark_explored";
  objectType?: ObjectType;
  slug: string;
}

interface ActionResult {
  ok: boolean;
  error?: string;
}

interface ObservatoryContextValue {
  supabaseConfigured: boolean;
  loading: boolean;
  user: User | null;
  profile: ProfileRow | null;
  savedObjects: SavedObjectRow[];
  savedMissions: SavedMissionRow[];
  explorationHistory: ExplorationHistoryRow[];
  notes: ObservationNoteRow[];
  achievements: UserAchievementRow[];
  isObjectSaved: (type: ObjectType, slug: string) => boolean;
  isMissionSaved: (slug: string) => boolean;
  isObjectExplored: (type: ObjectType, slug: string) => boolean;
  toggleSaveObject: (type: ObjectType, slug: string) => Promise<ActionResult>;
  toggleSaveMission: (slug: string) => Promise<ActionResult>;
  markExplored: (type: ObjectType, slug: string) => Promise<ActionResult>;
  addNote: (type: ObjectType, slug: string, title: string, body: string) => Promise<ActionResult>;
  updateNote: (id: string, title: string, body: string) => Promise<ActionResult>;
  deleteNote: (id: string) => Promise<ActionResult>;
  signOut: () => Promise<void>;
  refreshData: () => Promise<void>;
}

const PENDING_KEY = "cosmora_pending_action";

const ObservatoryContext = createContext<ObservatoryContextValue | null>(null);

export function useObservatory() {
  const ctx = useContext(ObservatoryContext);
  if (!ctx) {
    throw new Error("useObservatory must be used inside ObservatoryProvider");
  }
  return ctx;
}

export function ObservatoryProvider({ children }: { children: React.ReactNode }) {
  const { configured: supabaseConfigured } = getSupabaseEnv();
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);

  const [loading, setLoading] = useState(supabaseConfigured);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [savedObjects, setSavedObjects] = useState<SavedObjectRow[]>([]);
  const [savedMissions, setSavedMissions] = useState<SavedMissionRow[]>([]);
  const [explorationHistory, setExplorationHistory] = useState<ExplorationHistoryRow[]>([]);
  const [notes, setNotes] = useState<ObservationNoteRow[]>([]);
  const [achievements, setAchievements] = useState<UserAchievementRow[]>([]);
  const [authPromptOpen, setAuthPromptOpen] = useState(false);

  const clearUserData = useCallback(() => {
    setProfile(null);
    setSavedObjects([]);
    setSavedMissions([]);
    setExplorationHistory([]);
    setNotes([]);
    setAchievements([]);
  }, []);

  const loadUserData = useCallback(
    async (activeUser: User) => {
      if (!supabase) return;
      const [
        profileRes,
        objectsRes,
        missionsRes,
        historyRes,
        notesRes,
        achievementsRes,
      ] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", activeUser.id).maybeSingle(),
        supabase
          .from("saved_objects")
          .select("*")
          .eq("user_id", activeUser.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("saved_missions")
          .select("*")
          .eq("user_id", activeUser.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("exploration_history")
          .select("*")
          .eq("user_id", activeUser.id)
          .order("last_explored_at", { ascending: false }),
        supabase
          .from("observation_notes")
          .select("*")
          .eq("user_id", activeUser.id)
          .order("updated_at", { ascending: false }),
        supabase
          .from("user_achievements")
          .select("*")
          .eq("user_id", activeUser.id)
          .order("earned_at", { ascending: true }),
      ]);

      if (profileRes.data) setProfile(profileRes.data as ProfileRow);
      if (objectsRes.data) setSavedObjects(objectsRes.data as SavedObjectRow[]);
      if (missionsRes.data) setSavedMissions(missionsRes.data as SavedMissionRow[]);
      if (historyRes.data) setExplorationHistory(historyRes.data as ExplorationHistoryRow[]);
      if (notesRes.data) setNotes(notesRes.data as ObservationNoteRow[]);
      if (achievementsRes.data) setAchievements(achievementsRes.data as UserAchievementRow[]);
    },
    [supabase]
  );

  const syncAchievements = useCallback(async () => {
    if (!supabase || !user) return;
    const { data } = await supabase.rpc("sync_my_achievements");
    if (Array.isArray(data)) {
      setAchievements(data as UserAchievementRow[]);
    }
  }, [supabase, user]);

  useEffect(() => {
    if (!supabase) return;

    const runPendingAction = async (activeUser: User) => {
      if (typeof window === "undefined") return;
      const raw = window.sessionStorage.getItem(PENDING_KEY);
      if (!raw) return;
      window.sessionStorage.removeItem(PENDING_KEY);
      try {
        const pending = JSON.parse(raw) as PendingAction;
        if (pending.kind === "save_object" && pending.objectType) {
          await supabase.from("saved_objects").upsert(
            {
              user_id: activeUser.id,
              object_type: pending.objectType,
              object_slug: pending.slug,
            },
            { onConflict: "user_id,object_type,object_slug" }
          );
        } else if (pending.kind === "save_mission") {
          await supabase.from("saved_missions").upsert(
            { user_id: activeUser.id, mission_slug: pending.slug },
            { onConflict: "user_id,mission_slug" }
          );
        } else if (pending.kind === "mark_explored" && pending.objectType) {
          await supabase.from("exploration_history").upsert(
            {
              user_id: activeUser.id,
              object_type: pending.objectType,
              object_slug: pending.slug,
              visit_count: 1,
            },
            { onConflict: "user_id,object_type,object_slug" }
          );
          await supabase.rpc("sync_my_achievements");
        }
      } catch {
        // Ignore malformed pending action
      }
    };

    let mounted = true;
    supabase.auth.getUser().then(async ({ data }) => {
      if (!mounted) return;
      const currentUser = data.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        await runPendingAction(currentUser);
        await loadUserData(currentUser);
      }
      if (mounted) setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (nextUser) {
        await runPendingAction(nextUser);
        await loadUserData(nextUser);
      } else {
        clearUserData();
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [supabase, loadUserData, clearUserData]);

  const promptSignIn = useCallback((pending?: PendingAction) => {
    if (pending && typeof window !== "undefined") {
      try {
        window.sessionStorage.setItem(PENDING_KEY, JSON.stringify(pending));
      } catch {
        // Ignore storage errors
      }
    }
    setAuthPromptOpen(true);
  }, []);

  const isObjectSaved = useCallback(
    (type: ObjectType, slug: string) =>
      savedObjects.some((o) => o.object_type === type && o.object_slug === slug),
    [savedObjects]
  );

  const isMissionSaved = useCallback(
    (slug: string) => savedMissions.some((m) => m.mission_slug === slug),
    [savedMissions]
  );

  const isObjectExplored = useCallback(
    (type: ObjectType, slug: string) =>
      explorationHistory.some((h) => h.object_type === type && h.object_slug === slug),
    [explorationHistory]
  );

  const toggleSaveObject = useCallback(
    async (type: ObjectType, slug: string): Promise<ActionResult> => {
      if (!supabase || !user) {
        promptSignIn({ kind: "save_object", objectType: type, slug });
        return { ok: false, error: "Sign in required to save celestial objects." };
      }

      const existing = savedObjects.find(
        (o) => o.object_type === type && o.object_slug === slug
      );

      if (existing) {
        const prev = savedObjects;
        setSavedObjects((curr) => curr.filter((o) => o.id !== existing.id));
        const { error } = await supabase
          .from("saved_objects")
          .delete()
          .eq("id", existing.id)
          .eq("user_id", user.id);

        if (error) {
          setSavedObjects(prev);
          return { ok: false, error: "Could not remove saved object." };
        }
        return { ok: true };
      }

      const { data, error } = await supabase
        .from("saved_objects")
        .insert({ user_id: user.id, object_type: type, object_slug: slug })
        .select()
        .single();

      if (error || !data) {
        return { ok: false, error: "Could not save object to My Observatory." };
      }

      setSavedObjects((curr) => [data as SavedObjectRow, ...curr]);
      return { ok: true };
    },
    [supabase, user, savedObjects, promptSignIn]
  );

  const toggleSaveMission = useCallback(
    async (slug: string): Promise<ActionResult> => {
      if (!supabase || !user) {
        promptSignIn({ kind: "save_mission", slug });
        return { ok: false, error: "Sign in required to bookmark missions." };
      }

      const existing = savedMissions.find((m) => m.mission_slug === slug);
      if (existing) {
        const prev = savedMissions;
        setSavedMissions((curr) => curr.filter((m) => m.id !== existing.id));
        const { error } = await supabase
          .from("saved_missions")
          .delete()
          .eq("id", existing.id)
          .eq("user_id", user.id);

        if (error) {
          setSavedMissions(prev);
          return { ok: false, error: "Could not remove mission bookmark." };
        }
        return { ok: true };
      }

      const { data, error } = await supabase
        .from("saved_missions")
        .insert({ user_id: user.id, mission_slug: slug })
        .select()
        .single();

      if (error || !data) {
        return { ok: false, error: "Could not bookmark mission." };
      }

      setSavedMissions((curr) => [data as SavedMissionRow, ...curr]);
      await syncAchievements();
      return { ok: true };
    },
    [supabase, user, savedMissions, promptSignIn, syncAchievements]
  );

  const markExplored = useCallback(
    async (type: ObjectType, slug: string): Promise<ActionResult> => {
      if (!supabase || !user) {
        promptSignIn({ kind: "mark_explored", objectType: type, slug });
        return { ok: false, error: "Sign in required to log exploration history." };
      }

      const existing = explorationHistory.find(
        (h) => h.object_type === type && h.object_slug === slug
      );

      if (existing) {
        const { data, error } = await supabase
          .from("exploration_history")
          .update({
            last_explored_at: new Date().toISOString(),
            visit_count: existing.visit_count + 1,
          })
          .eq("id", existing.id)
          .eq("user_id", user.id)
          .select()
          .single();

        if (error || !data) {
          return { ok: false, error: "Could not update exploration log." };
        }
        setExplorationHistory((curr) =>
          curr.map((h) => (h.id === existing.id ? (data as ExplorationHistoryRow) : h))
        );
        await syncAchievements();
        return { ok: true };
      }

      const { data, error } = await supabase
        .from("exploration_history")
        .insert({
          user_id: user.id,
          object_type: type,
          object_slug: slug,
          visit_count: 1,
        })
        .select()
        .single();

      if (error || !data) {
        return { ok: false, error: "Could not log exploration." };
      }

      setExplorationHistory((curr) => [data as ExplorationHistoryRow, ...curr]);
      await syncAchievements();
      return { ok: true };
    },
    [supabase, user, explorationHistory, promptSignIn, syncAchievements]
  );

  const addNote = useCallback(
    async (
      type: ObjectType,
      slug: string,
      title: string,
      body: string
    ): Promise<ActionResult> => {
      if (!supabase || !user) {
        return { ok: false, error: "Sign in required to save observation notes." };
      }
      const cleanTitle = title.trim();
      const cleanBody = body.trim();
      if (!cleanTitle || !cleanBody) {
        return { ok: false, error: "Both title and note body are required." };
      }

      const { data, error } = await supabase
        .from("observation_notes")
        .insert({
          user_id: user.id,
          object_type: type,
          object_slug: slug,
          title: cleanTitle,
          body: cleanBody,
        })
        .select()
        .single();

      if (error || !data) {
        return { ok: false, error: "Failed to save observation note." };
      }

      setNotes((curr) => [data as ObservationNoteRow, ...curr]);
      return { ok: true };
    },
    [supabase, user]
  );

  const updateNote = useCallback(
    async (id: string, title: string, body: string): Promise<ActionResult> => {
      if (!supabase || !user) {
        return { ok: false, error: "Sign in required to update notes." };
      }
      const cleanTitle = title.trim();
      const cleanBody = body.trim();
      if (!cleanTitle || !cleanBody) {
        return { ok: false, error: "Title and body cannot be empty." };
      }

      const { data, error } = await supabase
        .from("observation_notes")
        .update({ title: cleanTitle, body: cleanBody })
        .eq("id", id)
        .eq("user_id", user.id)
        .select()
        .single();

      if (error || !data) {
        return { ok: false, error: "Failed to update observation note." };
      }

      setNotes((curr) =>
        curr.map((n) => (n.id === id ? (data as ObservationNoteRow) : n))
      );
      return { ok: true };
    },
    [supabase, user]
  );

  const deleteNote = useCallback(
    async (id: string): Promise<ActionResult> => {
      if (!supabase || !user) {
        return { ok: false, error: "Sign in required to delete notes." };
      }
      const prev = notes;
      setNotes((curr) => curr.filter((n) => n.id !== id));

      const { error } = await supabase
        .from("observation_notes")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) {
        setNotes(prev);
        return { ok: false, error: "Failed to delete observation note." };
      }
      return { ok: true };
    },
    [supabase, user, notes]
  );

  const signOut = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    clearUserData();
    setUser(null);
  }, [supabase, clearUserData]);

  const refreshData = useCallback(async () => {
    if (!user) return;
    await loadUserData(user);
  }, [user, loadUserData]);

  return (
    <ObservatoryContext.Provider
      value={{
        supabaseConfigured,
        loading,
        user,
        profile,
        savedObjects,
        savedMissions,
        explorationHistory,
        notes,
        achievements,
        isObjectSaved,
        isMissionSaved,
        isObjectExplored,
        toggleSaveObject,
        toggleSaveMission,
        markExplored,
        addNote,
        updateNote,
        deleteNote,
        signOut,
        refreshData,
      }}
    >
      {children}

      {/* Sign-In Prompt Modal when signed-out visitor clicks a save action */}
      {authPromptOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Sign in to MY OBSERVATORY"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
        >
          <div className="w-full max-w-md rounded-2xl observatory-glass p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-mono-hud uppercase tracking-[0.18em] text-[#70C8FF]">
                  MY OBSERVATORY
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-[#DCE7F5]">
                  {supabaseConfigured
                    ? "Sign in to save your discovery"
                    : "Supabase Configuration Required"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setAuthPromptOpen(false)}
                aria-label="Close sign-in prompt"
                className="rounded-full p-1.5 text-[#91A1B8] hover:text-[#DCE7F5] hover:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {supabaseConfigured ? (
              <>
                <p className="text-sm text-[#91A1B8] leading-relaxed">
                  Create a free observer account or sign in to save favorite
                  planets, bookmark space missions, and keep personal
                  observation notes. Your action will continue right after sign-in.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <Link
                    href="/login"
                    onClick={() => setAuthPromptOpen(false)}
                    className="rounded-full bg-[#70C8FF]/20 border border-[#70C8FF]/60 px-5 py-2 text-xs font-mono-hud uppercase tracking-[0.15em] text-[#DCE7F5] hover:bg-[#70C8FF]/30"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setAuthPromptOpen(false)}
                    className="rounded-full observatory-glass px-5 py-2 text-xs font-mono-hud uppercase tracking-[0.15em] text-[#DCE7F5] hover:border-[#A78BFA]/60"
                  >
                    Create Account
                  </Link>
                </div>
              </>
            ) : (
              <p className="text-sm text-[#91A1B8] leading-relaxed">
                Personal saves and MY OBSERVATORY require{" "}
                <code className="text-[#DCE7F5]">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
                and{" "}
                <code className="text-[#DCE7F5]">
                  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
                </code>{" "}
                in <code className="text-[#DCE7F5]">.env.local</code>, plus the
                SQL migration in{" "}
                <code className="text-[#DCE7F5]">supabase/migrations/</code>.
              </p>
            )}
          </div>
        </div>
      )}
    </ObservatoryContext.Provider>
  );
}
