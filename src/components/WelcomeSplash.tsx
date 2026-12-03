"use client";

import { useEffect, useState } from "react";

export default function WelcomeSplash() {
  const [phase, setPhase] = useState<"visible" | "fading" | "gone">("visible");

  useEffect(() => {
    const fadeTimer = setTimeout(() => setPhase("fading"), 1150);
    const hideTimer = setTimeout(() => setPhase("gone"), 1600);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (phase === "gone") return null;

  return (
    <div
      role="status"
      aria-live="polite"
      onClick={() => setPhase("gone")}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#05091F] px-6 text-center transition-all duration-500 print:hidden cursor-pointer ${
        phase === "fading"
          ? "pointer-events-none opacity-0 scale-[1.02]"
          : "opacity-100 scale-100"
      }`}
    >
      {/* Luminous cobalt aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-[26rem] w-[26rem] rounded-full bg-[#2563EB]/25 blur-[110px]"
      />

      <div className="relative flex flex-col items-center">
        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#38BDF8]/45 bg-[#0C184A] shadow-[0_0_32px_rgba(56,189,248,0.35)]">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#38BDF8"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-7 w-7"
          >
            <rect x="6" y="6" width="12" height="12" rx="2" />
            <rect x="9.5" y="9.5" width="5" height="5" rx="0.5" />
            <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
          </svg>
        </div>

        <p className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.22em] text-[#7DD3FC]">
          Welcome · CIT University BS CpE
        </p>

        <h2 className="mt-2.5 text-3xl sm:text-5xl font-black tracking-tight text-white">
          Course Load Planner
        </h2>

        <p className="mt-2 text-sm sm:text-base font-medium text-[#93C5FD]">
          Initializing your interactive engineering workspace
        </p>

        {/* Animated Boot Progress Bar */}
        <div className="mt-7 h-1.5 w-56 sm:w-64 overflow-hidden rounded-full bg-white/10">
          <div className="splash-bar h-full rounded-full bg-gradient-to-r from-[#2563EB] via-[#38BDF8] to-[#E0F2FE] shadow-[0_0_16px_#38bdf8]" />
        </div>
      </div>
    </div>
  );
}
