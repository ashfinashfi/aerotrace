"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Globe2, Terminal, Wind } from "lucide-react";
import { ParticleWave } from "@/components/ui/particle-wave";
import { CornerNav } from "./CornerNav";

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function bandAlpha(p: number, start: number, fadeIn: number, fadeOut: number, end: number) {
  if (p < start || p > end) return 0;
  if (p < fadeIn) return clamp01((p - start) / Math.max(0.001, fadeIn - start));
  if (p > fadeOut) return clamp01((end - p) / Math.max(0.001, end - fadeOut));
  return 1;
}

export function ParallaxStory() {
  const [p, setP] = useState(0);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const forcedP = params.get("p");
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const rm = params.get("reducedMotion") === "1" || mediaQuery.matches;

    const rafId = requestAnimationFrame(() => {
      setReducedMotion(rm);
      if (forcedP !== null && !Number.isNaN(Number(forcedP))) {
        setP(clamp01(Number(forcedP)));
        document.body.id = "screenshot-ready";
      }
    });

    if (forcedP !== null && !Number.isNaN(Number(forcedP))) {
      return () => cancelAnimationFrame(rafId);
    }

    const onScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) return;
      setP(clamp01(window.scrollY / maxScroll));
    };

    const onPointerMove = (e: PointerEvent) => {
      if (rm || e.pointerType === "coarse") return;
      setPointer({
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: (e.clientY / window.innerHeight) * 2 - 1,
      });
    };

    const onMotionChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    mediaQuery.addEventListener("change", onMotionChange);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      mediaQuery.removeEventListener("change", onMotionChange);
    };
  }, []);

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  }, [reducedMotion]);

  const px = reducedMotion ? 0 : pointer.x;
  const py = reducedMotion ? 0 : pointer.y;

  const coverAlpha = p < 0.22 ? 1 - clamp01((p - 0.1) / 0.12) : 0;
  const s1Alpha = bandAlpha(p, 0.16, 0.24, 0.44, 0.52);
  const s2Alpha = bandAlpha(p, 0.46, 0.54, 0.72, 0.8);
  const s3Alpha = p > 0.74 ? clamp01((p - 0.74) / 0.08) : 0;

  const s1Local = clamp01((p - 0.16) / 0.36);
  const s2Local = clamp01((p - 0.46) / 0.34);
  const s3Local = clamp01((p - 0.74) / 0.26);

  return (
    <div className="relative bg-[#07080a] text-zinc-100">
      <CornerNav visible={p > 0.04} onResetTop={scrollToTop} />

      {/* Scroll height track */}
      <div className="h-[440vh] w-full" aria-hidden="true" />

      {/* Fixed full-viewport stage with continuous ParticleWave */}
      <div className="fixed inset-0 overflow-hidden bg-[#07080a]">
        {/* Continuous ParticleWave Ocean across the entire landing page */}
        <div
          className="absolute inset-0"
          style={{
            transform: `translate3d(${px * -8}px, ${py * -6}px, 0) scale(${1.02 + Math.sin(p * Math.PI) * 0.08
              })`,
          }}
        >
          <ParticleWave />
        </div>

        {/* Subtle ambient vignette for crisp text readability */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(7,8,10,0.65)_100%)]" />

        {/* BEAT 0: Opening Cover */}
        <section
          style={{
            opacity: coverAlpha,
            visibility: coverAlpha > 0.01 ? "visible" : "hidden",
          }}
          className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center pointer-events-none"
        >
          <div
            style={{
              transform: `translate3d(${px * 10}px, ${-p * 160 + py * 8}px, 0)`,
            }}
          >
            <h1 className="font-sans font-bold tracking-[-0.04em] text-zinc-100 leading-[0.88] select-none text-[clamp(3.5rem,min(12vw,19dvh),11.5rem)]">
              AEROTRACE
            </h1>
            <p className="mt-5 mx-auto max-w-xl text-sm md:text-base text-zinc-300 font-normal tracking-normal">
              Live air-quality telemetry correlated with wind vectors, Python
              diagnostics, and cited regional advisories.
            </p>
            <div
              className={`mt-7 flex flex-wrap items-center justify-center gap-3 ${coverAlpha > 0.15 ? "pointer-events-auto" : "pointer-events-none"
                }`}
            >
              <Link
                href="/login"
                tabIndex={coverAlpha > 0.15 ? 0 : -1}
                className="rounded-lg border border-white/15 bg-zinc-950/75 px-5 py-2.5 text-xs font-medium text-zinc-200 backdrop-blur-md hover:border-white/35 hover:text-white transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/dashboard"
                tabIndex={coverAlpha > 0.15 ? 0 : -1}
                className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-100 px-5 py-2.5 text-xs font-semibold text-zinc-950 hover:bg-white transition-colors"
              >
                <span>Launch Dashboard</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* BEAT 1: The Problem */}
        <section
          style={{
            opacity: s1Alpha,
            visibility: s1Alpha > 0.01 ? "visible" : "hidden",
          }}
          className="absolute inset-0 flex items-center px-8 md:px-20 pointer-events-none"
        >
          <div
            className="max-w-lg"
            style={{
              transform: `translate3d(${px * 10}px, ${(0.5 - s1Local) * 70 + py * 8}px, 0)`,
            }}
          >
            <h2 className="text-3xl md:text-5xl font-semibold tracking-tight text-zinc-50 leading-[1.08]">
              Raw AQI numbers hide the wind story.
            </h2>
            <p className="mt-4 text-base md:text-lg text-zinc-300 leading-relaxed">
              Public dashboards report PM2.5 and NO2 in isolation. Without live
              wind vectors and temperature inversions, cities cannot see where
              pollution spikes actually originate.
            </p>
          </div>
        </section>

        {/* BEAT 2: Live Telemetry + Adaption Python Sandbox */}
        <section
          style={{
            opacity: s2Alpha,
            visibility: s2Alpha > 0.01 ? "visible" : "hidden",
          }}
          className="absolute inset-0 flex items-center justify-end px-8 md:px-20 pointer-events-none"
        >
          <div
            className="max-w-lg text-left"
            style={{
              transform: `translate3d(${px * 10}px, ${(0.5 - s2Local) * 70 + py * 8}px, 0)`,
            }}
          >
            <h2 className="text-3xl md:text-5xl font-semibold tracking-tight text-zinc-50 leading-[1.08]">
              Statistical Python meets live local context.
            </h2>
            <p className="mt-4 text-base md:text-lg text-zinc-300 leading-relaxed">
              Open-Meteo feeds 7 days of hourly pollutants and wind vectors
              directly into Adaption&apos;s Python sandbox, cross-referenced with
              live web advisories in six languages.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 text-xs font-mono text-zinc-300">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-zinc-950/75 px-3 py-1.5 backdrop-blur-md">
                <Terminal className="h-3.5 w-3.5 text-emerald-400" />
                <span>code_execution</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-zinc-950/75 px-3 py-1.5 backdrop-blur-md">
                <Globe2 className="h-3.5 w-3.5 text-sky-400" />
                <span>EN · HI · BN · TA · MR · ML</span>
              </span>
            </div>
          </div>
        </section>

        {/* BEAT 3 (Finale): Actionable Clarity + CTAs */}
        <section
          style={{
            opacity: s3Alpha,
            visibility: s3Alpha > 0.01 ? "visible" : "hidden",
          }}
          className="absolute inset-0 flex items-center px-8 md:px-20 pointer-events-none"
        >
          <div
            className="max-w-xl"
            style={{
              transform: `translate3d(${px * 10}px, ${(1 - s3Local) * 45 + py * 8}px, 0)`,
            }}
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-xs font-mono text-emerald-300 mb-5 backdrop-blur-md">
              <Wind className="h-3.5 w-3.5" />
              <span>Live Atmospheric Command Center</span>
            </div>
            <h2 className="text-4xl md:text-6xl font-semibold tracking-tight text-zinc-50 leading-[1.04]">
              Inspect any city in seconds.
            </h2>
            <p className="mt-4 text-base md:text-lg text-zinc-300 leading-relaxed">
              Compare two cities side by side, inspect hourly AQI heatmaps, and
              run cited multilingual investigations backed by real Python
              telemetry.
            </p>
            <div
              className={`mt-8 flex flex-wrap items-center gap-4 ${s3Alpha > 0.15 ? "pointer-events-auto" : "pointer-events-none"
                }`}
            >
              <Link
                href="/dashboard"
                tabIndex={s3Alpha > 0.15 ? 0 : -1}
                className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-5 py-3 text-sm font-semibold text-zinc-950 hover:bg-white transition-colors"
              >
                <span>Open Dashboard</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                tabIndex={s3Alpha > 0.15 ? 0 : -1}
                className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-zinc-950/75 px-5 py-3 text-sm font-medium text-zinc-100 backdrop-blur-md hover:border-white/40 transition-colors"
              >
                <span>Sign In</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
