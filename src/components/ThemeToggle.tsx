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
      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E4DDD2] bg-white/90 px-3.5 text-xs sm:text-sm font-bold text-[#181512] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#881337] hover:text-[#881337] hover:ring-2 hover:ring-[#881337]/15 hover:shadow-sm active:scale-[0.98] dark:border-white/15 dark:bg-white/8 dark:text-stone-100 dark:hover:border-[#FB7185] dark:hover:text-white cursor-pointer"
    >
      {dark ? (
        <>
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            className="h-4 w-4 text-amber-300"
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
            strokeWidth={1.8}
            className="h-4 w-4 text-[#881337]"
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
