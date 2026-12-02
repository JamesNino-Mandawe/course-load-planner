"use client";

import { useState } from "react";

export default function ThemeToggle() {
  const [dark, setDark] = useState(false);

  const handleToggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#E6DFD5] bg-white/80 px-3 text-xs font-semibold text-[#575049] transition-colors hover:border-[#7C1D2A]/40 hover:text-[#1C1917] dark:border-white/10 dark:bg-white/5 dark:text-stone-300 dark:hover:border-white/25 dark:hover:text-white cursor-pointer"
    >
      {dark ? (
        <>
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.7}
            className="h-3.5 w-3.5 text-amber-300"
          >
            <circle cx="10" cy="10" r="3.5" />
            <path
              d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4"
              strokeLinecap="round"
            />
          </svg>
          <span>Light</span>
        </>
      ) : (
        <>
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.7}
            className="h-3.5 w-3.5 text-[#7C1D2A]"
          >
            <path
              d="M15.5 12.2A6 6 0 0 1 7.8 4.5a6 6 0 1 0 7.7 7.7Z"
              strokeLinejoin="round"
            />
          </svg>
          <span>Dark</span>
        </>
      )}
    </button>
  );
}
