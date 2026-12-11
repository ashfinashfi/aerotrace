"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Wind, ArrowRight, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ParticleWave } from "@/components/ui/particle-wave";

function LoginForm() {
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/dashboard";

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setNotice(null);

    try {
      const supabase = createClient();
      if (mode === "signin") {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
        window.location.assign(redirectTo);
      } else {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
        });
        if (signUpError) throw signUpError;
        if (data.session) {
          window.location.assign(redirectTo);
        } else {
          setNotice(
            "Account created! Supabase requires email confirmation before first sign-in (check your inbox, or disable 'Confirm email' in Supabase Auth settings)."
          );
          setMode("signin");
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#07080a] flex items-center justify-center p-6">
      <div className="pointer-events-none fixed inset-0 opacity-45">
        <ParticleWave />
      </div>
      <div className="pointer-events-none fixed inset-0 bg-gradient-to-b from-[#07080a]/70 via-[#07080a]/45 to-[#07080a]/90" />

      <Link
        href="/"
        className="fixed top-6 left-6 z-20 inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight text-zinc-100 hover:text-white transition-colors"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-zinc-900/80 backdrop-blur">
          <Wind className="h-4 w-4 text-emerald-400" />
        </span>
        <span>AeroTrace</span>
      </Link>

      <div className="relative z-10 w-full max-w-md rounded-2xl border border-white/10 bg-[#0c0d10]/90 p-7 backdrop-blur-xl shadow-2xl">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-50">
            {mode === "signin" ? "Sign in to AeroTrace" : "Create your account"}
          </h1>
          <p className="mt-1.5 text-sm text-zinc-400">
            Access live Open-Meteo telemetry, saved cities, and Adaption Python
            investigations.
          </p>
        </div>

        <div className="mb-5 grid grid-cols-2 rounded-lg border border-white/10 bg-zinc-950/70 p-1">
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setError(null);
            }}
            className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
              mode === "signin"
                ? "bg-zinc-800 text-white"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setError(null);
            }}
            className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
              mode === "signup"
                ? "bg-zinc-800 text-white"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Email address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-white/10 bg-zinc-950/90 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500/60 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full rounded-lg border border-white/10 bg-zinc-950/90 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500/60 focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
              {error}
            </div>
          )}

          {notice && (
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
              {notice}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-100 px-4 py-2.5 text-sm font-medium text-zinc-950 hover:bg-white transition-colors disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <span>
                  {mode === "signin" ? "Enter Command Center" : "Create Account"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#07080a] flex items-center justify-center text-zinc-400 text-sm">
          Loading...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
