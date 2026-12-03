"use client";

import { useEffect, useState } from "react";

const GREETING = "Hello, welcome.";

export default function WelcomeSplash() {
  const [charCount, setCharCount] = useState(0);
  const [phase, setPhase] = useState<"typing" | "fading" | "gone">("typing");

  useEffect(() => {
    if (phase !== "typing") return;

    if (charCount < GREETING.length) {
      const timer = setTimeout(() => setCharCount((prev) => prev + 1), 65);
      return () => clearTimeout(timer);
    }

    const fadeTimer = setTimeout(() => setPhase("fading"), 420);
    const hideTimer = setTimeout(() => setPhase("gone"), 860);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, [charCount, phase]);

  if (phase === "gone") return null;

  return (
    <div
      role="status"
      aria-live="polite"
      onClick={() => setPhase("gone")}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#F6F9FC] px-6 text-center transition-opacity duration-400 print:hidden cursor-pointer ${
        phase === "fading" ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <p className="inline-flex items-center text-4xl sm:text-6xl font-extrabold tracking-tight text-[#0F172A]">
        <span>{GREETING.slice(0, charCount)}</span>
        <span
          aria-hidden="true"
          className="typewriter-caret ml-1 inline-block h-[0.95em] w-[3.5px] rounded-full bg-[#1D4ED8]"
        />
      </p>
    </div>
  );
}
