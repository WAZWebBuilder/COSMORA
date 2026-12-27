"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertTriangle, UserPlus } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { getSupabaseEnv } from "@/lib/supabase/config";

export default function SignupPage() {
  const router = useRouter();
  const { configured } = getSupabaseEnv();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase is not configured in environment variables.");
      return;
    }

    if (username.trim().length < 2) {
      setError("Display name must be at least 2 characters.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { username: username.trim() },
      },
    });
    setLoading(false);

    if (signUpError) {
      setError(signUpError.message);
      return;
    }

    if (data.session) {
      router.push("/observatory");
      router.refresh();
      return;
    }

    setNotice(
      "Account created! Check your email inbox to confirm your address before signing in."
    );
  };

  return (
    <main className="flex-1 mx-auto w-full max-w-md px-6 pt-32 pb-20">
      <div className="rounded-2xl observatory-glass p-7 space-y-6">
        <div className="space-y-2">
          <p className="text-[11px] font-mono-hud uppercase tracking-[0.2em] text-[#A78BFA]">
            New Observer Registration
          </p>
          <h1 className="font-display text-3xl font-bold text-[#DCE7F5]">
            Create Account
          </h1>
          <p className="text-sm text-[#91A1B8]">
            Set up your personal MY OBSERVATORY research log.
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
              registration.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="signup-username"
              className="block text-xs font-mono-hud uppercase tracking-[0.14em] text-[#91A1B8]"
            >
              Display Name
            </label>
            <input
              id="signup-username"
              type="text"
              required
              minLength={2}
              maxLength={48}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Commander Vega"
              className="w-full rounded-xl bg-[#070B16] border border-[#DCE7F5]/15 px-3.5 py-2.5 text-sm text-[#DCE7F5] placeholder:text-[#91A1B8]/60"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="signup-email"
              className="block text-xs font-mono-hud uppercase tracking-[0.14em] text-[#91A1B8]"
            >
              Email
            </label>
            <input
              id="signup-email"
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
              htmlFor="signup-password"
              className="block text-xs font-mono-hud uppercase tracking-[0.14em] text-[#91A1B8]"
            >
              Password
            </label>
            <input
              id="signup-password"
              type="password"
              autoComplete="new-password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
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

          {notice && (
            <div
              role="status"
              className="rounded-xl border border-[#70D6B0]/40 bg-[#70D6B0]/10 px-3.5 py-2.5 text-xs text-[#70D6B0]"
            >
              {notice}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !configured}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#A78BFA]/20 border border-[#A78BFA]/60 px-5 py-2.5 text-xs font-mono-hud uppercase tracking-[0.16em] text-[#DCE7F5] hover:bg-[#A78BFA]/30 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{loading ? "Creating Account..." : "Create Account"}</span>
          </button>
        </form>

        <p className="text-xs text-[#91A1B8] text-center">
          Already registered?{" "}
          <Link href="/login" className="text-[#70C8FF] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
