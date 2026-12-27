"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertTriangle, LogIn } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { getSupabaseEnv } from "@/lib/supabase/config";

export default function LoginPage() {
  const router = useRouter();
  const { configured } = getSupabaseEnv();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase is not configured in environment variables.");
      return;
    }

    if (!email.trim() || !password) {
      setError("Please enter both your email and password.");
      return;
    }

    setLoading(true);
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoading(false);

    if (authError) {
      setError(authError.message);
      return;
    }

    router.push("/observatory");
    router.refresh();
  };

  return (
    <main className="flex-1 mx-auto w-full max-w-md px-6 pt-32 pb-20">
      <div className="rounded-2xl observatory-glass p-7 space-y-6">
        <div className="space-y-2">
          <p className="text-[11px] font-mono-hud uppercase tracking-[0.2em] text-[#70C8FF]">
            Observer Access
          </p>
          <h1 className="font-display text-3xl font-bold text-[#DCE7F5]">
            Sign In to COSMORA
          </h1>
          <p className="text-sm text-[#91A1B8]">
            Access your saved planets, bookmarked missions, and personal
            observation log.
          </p>
        </div>

        {!configured && (
          <div className="rounded-xl border border-[#F5C978]/40 bg-[#F5C978]/10 p-3.5 text-xs text-[#DCE7F5] space-y-1.5">
            <div className="flex items-center gap-2 font-mono-hud uppercase tracking-[0.14em] text-[#F5C978]">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <span>Supabase Setup Required</span>
            </div>
            <p className="text-[#91A1B8] leading-relaxed">
              Add <code className="text-[#DCE7F5]">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
              and{" "}
              <code className="text-[#DCE7F5]">
                NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
              </code>{" "}
              to <code className="text-[#DCE7F5]">.env.local</code> to enable
              authentication.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="login-email"
              className="block text-xs font-mono-hud uppercase tracking-[0.14em] text-[#91A1B8]"
            >
              Email
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="observer@example.com"
              className="w-full rounded-xl bg-[#070B16] border border-[#DCE7F5]/15 px-3.5 py-2.5 text-sm text-[#DCE7F5] placeholder:text-[#91A1B8]/60"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="login-password"
              className="block text-xs font-mono-hud uppercase tracking-[0.14em] text-[#91A1B8]"
            >
              Password
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl bg-[#070B16] border border-[#DCE7F5]/15 px-3.5 py-2.5 text-sm text-[#DCE7F5] placeholder:text-[#91A1B8]/60"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-[#F5C978]/40 bg-[#F5C978]/10 px-3.5 py-2.5 text-xs text-[#F5C978]"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !configured}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#70C8FF]/20 border border-[#70C8FF]/60 px-5 py-2.5 text-xs font-mono-hud uppercase tracking-[0.16em] text-[#DCE7F5] hover:bg-[#70C8FF]/30 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{loading ? "Signing In..." : "Sign In"}</span>
          </button>
        </form>

        <p className="text-xs text-[#91A1B8] text-center">
          New to COSMORA?{" "}
          <Link href="/signup" className="text-[#70C8FF] hover:underline">
            Create an observer account
          </Link>
        </p>
      </div>
    </main>
  );
}
